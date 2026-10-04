"""
Caro AI Web Server - Powered by Rapfi Gomoku/Renju Engine
Supports LAN/WiFi access across all local devices (Phone, Tablet, PC)
"""
import os
import sys
import socket
import logging

# Ensure UTF-8 output on Windows console
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

from rapfi_controller import RapfiController

# Setup logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("CaroWebServer")

app = FastAPI(title="Caro Rapfi AI Web Server", version="1.0.0")

# Enable CORS for easy local access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize engine controller
ENGINE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "engine")
controller = RapfiController(engine_dir=ENGINE_DIR)

def get_lan_ips():
    """Lấy danh sách các IP trong mạng nội bộ"""
    ips = set()
    primary_ip = "127.0.0.1"
    
    # Cách 1: Socket UDP tới gateway
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0.5)
        s.connect(("8.8.8.8", 80))
        primary_ip = s.getsockname()[0]
        ips.add(primary_ip)
        s.close()
    except Exception:
        pass

    # Cách 2: Hostname
    try:
        hostname = socket.gethostname()
        for ip in socket.gethostbyname_ex(hostname)[2]:
            if not ip.startswith("127.") and not ip.startswith("169.254"):
                ips.add(ip)
    except Exception:
        pass

    # Sắp xếp để primary_ip lên đầu
    all_ips = list(ips)
    if primary_ip in all_ips:
        all_ips.remove(primary_ip)
        all_ips.insert(0, primary_ip)
    
    return primary_ip, all_ips

# Data Models
class NewGameRequest(BaseModel):
    board_size: int = 15
    rule: int = 0  # 0: Freestyle, 1: Standard, 2: Caro VN (chặn 2 đầu), 4: Renju
    strength: int = 60
    timeout_turn: int = 500
    max_depth: int = 8
    player_color: int = 1  # 1: Black (Đi trước), 2: White (Đi sau)

class MoveRequest(BaseModel):
    moves: List[List[int]]  # [[x, y, color], ...]
    board_size: int = 15
    rule: int = 0
    strength: int = 60
    timeout_turn: int = 500
    max_depth: int = 8

class HintRequest(BaseModel):
    moves: List[List[int]]
    board_size: int = 15
    rule: int = 0
    strength: int = 60
    timeout_turn: int = 600
    max_depth: int = 10

@app.get("/api/system-info")
def system_info():
    """Thông tin máy chủ, địa chỉ IP mạng nội bộ và trạng thái Rapfi"""
    primary_ip, all_ips = get_lan_ips()
    port = 8000
    lan_urls = [f"http://{ip}:{port}" for ip in all_ips]
    return {
        "status": "online",
        "primary_ip": primary_ip,
        "port": port,
        "primary_url": f"http://{primary_ip}:{port}",
        "all_urls": lan_urls,
        "engine": "Rapfi NNUE (mix9svq)",
        "supported_sizes": [15, 19, 20],
        "difficulty_presets": [
            {
                "id": "beginner",
                "name": "Tập sự (Level 1)",
                "desc": "Dành cho người mới làm quen, AI đánh nhẹ nhàng",
                "strength": 10,
                "max_depth": 2,
                "timeout_turn": 150
            },
            {
                "id": "easy",
                "name": "Dễ (Level 2)",
                "desc": "Tấn công và phòng thủ cơ bản",
                "strength": 30,
                "max_depth": 4,
                "timeout_turn": 250
            },
            {
                "id": "medium",
                "name": "Trung bình (Level 3)",
                "desc": "Phong trào, tính toán 4-6 nước, nắm bắt bẫy cờ",
                "strength": 55,
                "max_depth": 6,
                "timeout_turn": 450
            },
            {
                "id": "hard",
                "name": "Khó / Kiện tướng (Level 4)",
                "desc": "Tính toán sâu sắc, bẫy hiểm, ít sơ hở",
                "strength": 80,
                "max_depth": 10,
                "timeout_turn": 800
            },
            {
                "id": "master",
                "name": "Bậc thầy (Level 5)",
                "desc": "Khai cuộc chuẩn xác, công thủ toàn diện",
                "strength": 92,
                "max_depth": 14,
                "timeout_turn": 1500
            },
            {
                "id": "grandmaster",
                "name": "Đại kiện tướng (Cực mạnh)",
                "desc": "Sức mạnh tối đa vô đối của Rapfi NNUE",
                "strength": 100,
                "max_depth": 20,
                "timeout_turn": 2500
            }
        ]
    }

@app.post("/api/new-game")
def new_game(req: NewGameRequest):
    """Khởi tạo ván mới"""
    try:
        ai_first = (req.player_color == 2)
        res = controller.new_game(
            board_size=req.board_size,
            rule=req.rule,
            strength=req.strength,
            timeout_turn=req.timeout_turn,
            max_depth=req.max_depth,
            ai_first=ai_first
        )
        return res
    except Exception as e:
        logger.error(f"Lỗi khởi tạo ván mới: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/play-move")
def play_move(req: MoveRequest):
    """Gửi các nước đi hiện tại để AI tính toán nước tiếp theo"""
    try:
        res = controller.get_ai_move(
            moves=req.moves,
            board_size=req.board_size,
            rule=req.rule,
            strength=req.strength,
            timeout_turn=req.timeout_turn,
            max_depth=req.max_depth
        )
        if not res.get("success"):
            raise HTTPException(status_code=500, detail=res.get("error", "Lỗi tìm nước đi từ AI"))
        return res
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Lỗi tính toán nước đi: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/get-hint")
def get_hint(req: HintRequest):
    """Lấy gợi ý nước đi tối ưu cho người chơi hiện tại"""
    try:
        # AI tìm nước đi tốt nhất cho bên chuẩn bị đi
        res = controller.get_ai_move(
            moves=req.moves,
            board_size=req.board_size,
            rule=req.rule,
            strength=req.strength,
            timeout_turn=req.timeout_turn,
            max_depth=req.max_depth
        )
        if not res.get("success"):
            raise HTTPException(status_code=500, detail="Không thể tạo gợi ý lúc này.")
        return {
            "success": True,
            "hint_move": res.get("move"),
            "eval": res.get("eval", 0),
            "win_rate": res.get("win_rate", 50.0),
            "depth": res.get("depth", 0),
            "pv": res.get("pv", "")
        }
    except Exception as e:
        logger.error(f"Lỗi gợi ý nước đi: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Mount thư mục web chứa giao diện tĩnh
WEB_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "web")
if not os.path.exists(WEB_DIR):
    os.makedirs(WEB_DIR, exist_ok=True)

app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")

@app.get("/")
def serve_index():
    index_file = os.path.join(WEB_DIR, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return JSONResponse({"status": "Web Caro AI Server đang chạy. Đang tạo giao diện..."})

def main():
    primary_ip, all_ips = get_lan_ips()
    port = 8000
    
    print("=" * 68)
    print("    🎮 CARO AI - RAPFI ENGINE WEB SERVER (MẠNG NỘI BỘ LAN/WIFI)")
    print("=" * 68)
    print(f"👉 Truy cập trên máy tính này : http://localhost:{port}")
    print(f"👉 Truy cập từ ĐIỆN THOẠI / IPAD / MÁY KHÁC cùng mạng WiFi/LAN:")
    for ip in all_ips:
        print(f"   ★ http://{ip}:{port}")
    print("-" * 68)
    print("💡 Mở trình duyệt trên điện thoại hoặc quét mã QR trong giao diện để chơi!")
    print("=" * 68)
    
    uvicorn.run(app, host="0.0.0.0", port=port, log_level="warning")

if __name__ == "__main__":
    main()
