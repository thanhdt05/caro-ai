"""
Rapfi Engine Wrapper for Caro / Gomoku AI Web
"""
import subprocess
import threading
import queue
import time
import os
import re
import math
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("RapfiEngine")

from caro_vn_rules import (
    check_caro_vn_win,
    is_phantom_win,
    get_candidate_moves,
    get_winning_moves,
    get_valid_defenses,
    is_open_four,
    find_open_four_moves,
    verify_forced_win_in_2_ply,
    verify_vct_fork_in_3_ply,
    find_fork_threats,
    evaluate_caro_vn_move,
    find_safe_fallback_move
)

class RapfiController:
    def __init__(self, engine_dir="engine", exe_name=None):
        self.engine_dir = os.path.abspath(engine_dir)
        if exe_name is None:
            # Check available executables
            candidates = [
                "pbrain-rapfi-windows-avx2.exe",
                "pbrain-rapfi-windows-sse.exe",
                "pbrain-rapfi-windows-avx512.exe",
            ]
            for c in candidates:
                p = os.path.join(self.engine_dir, c)
                if os.path.exists(p):
                    exe_name = c
                    break
        if not exe_name:
            raise FileNotFoundError("Không tìm thấy Rapfi engine executable trong thư mục engine!")

        self.exe_path = os.path.join(self.engine_dir, exe_name)
        self.process = None
        self.stdout_queue = queue.Queue()
        self.reader_thread = None
        self.lock = threading.Lock()
        self.running = False
        self.current_rule = None
        self.current_size = None
        self.current_strength = None
        self.current_timeout = None
        self.current_depth = None
        self._start_process()

    def _start_process(self):
        with self.lock:
            self._stop_process_internal()
            logger.info(f"Khởi động Rapfi engine: {self.exe_path}")
            self.process = subprocess.Popen(
                [self.exe_path],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                cwd=self.engine_dir
            )
            self.running = True
            self.stdout_queue = queue.Queue()
            self.reader_thread = threading.Thread(target=self._reader_loop, daemon=True)
            self.reader_thread.start()
            
            # Drain startup messages
            time.sleep(0.1)
            self._drain_queue()

    def _reader_loop(self):
        while self.running and self.process and self.process.poll() is None:
            try:
                line = self.process.stdout.readline()
                if not line:
                    break
                line = line.strip()
                if line:
                    self.stdout_queue.put(line)
            except Exception as e:
                logger.error(f"Lỗi đọc stdout từ engine: {e}")
                break
        self.running = False

    def _drain_queue(self):
        items = []
        while not self.stdout_queue.empty():
            try:
                items.append(self.stdout_queue.get_nowait())
            except queue.Empty:
                break
        return items

    def _send_line(self, line: str):
        if not self.process or self.process.poll() is not None:
            logger.warning("Rapfi process đã dừng, đang khởi động lại...")
            self._start_process()
        self.process.stdin.write(line + "\n")
        self.process.stdin.flush()

    def _wait_for_line(self, predicate, timeout=5.0):
        start = time.time()
        collected = []
        while time.time() - start < timeout:
            try:
                line = self.stdout_queue.get(timeout=0.05)
                collected.append(line)
                if predicate(line):
                    return line, collected
            except queue.Empty:
                if not self.running or (self.process and self.process.poll() is not None):
                    break
        return None, collected

    def _stop_process_internal(self):
        self.running = False
        if self.process:
            try:
                self.process.stdin.write("END\n")
                self.process.stdin.flush()
            except Exception:
                pass
            try:
                self.process.terminate()
                self.process.wait(timeout=1.0)
            except Exception:
                try:
                    self.process.kill()
                except Exception:
                    pass
            try:
                if self.process.stdin:
                    self.process.stdin.close()
                if self.process.stdout:
                    self.process.stdout.close()
            except Exception:
                pass
            self.process = None

    def configure(self, board_size=15, rule=0, strength=60, timeout_turn=500, max_depth=8):
        """Cập nhật cấu hình engine nếu có thay đổi"""
        with self.lock:
            self._drain_queue()
            if board_size != self.current_size:
                self._send_line(f"START {board_size}")
                self._wait_for_line(lambda l: "OK" in l, timeout=2.0)
                self.current_size = board_size
            else:
                self._send_line("RESTART")
                self._wait_for_line(lambda l: "OK" in l, timeout=2.0)

            if rule != self.current_rule:
                self._send_line(f"INFO rule {rule}")
                self.current_rule = rule

            if strength != self.current_strength:
                self._send_line(f"INFO strength {strength}")
                self.current_strength = strength

            if timeout_turn != self.current_timeout:
                self._send_line(f"INFO timeout_turn {timeout_turn}")
                self.current_timeout = timeout_turn

            if max_depth != self.current_depth:
                self._send_line(f"INFO max_depth {max_depth}")
                self.current_depth = max_depth

    def new_game(self, board_size=15, rule=0, strength=60, timeout_turn=500, max_depth=8, ai_first=False):
        """Bắt đầu ván mới. Nếu ai_first=True, engine sẽ trả về nước đi đầu tiên."""
        engine_rule = 0 if rule == 2 else rule
        with self.lock:
            self._drain_queue()
            self._send_line(f"START {board_size}")
            self._wait_for_line(lambda l: "OK" in l, timeout=2.0)
            self.current_size = board_size
            
            self._send_line(f"INFO rule {engine_rule}")
            self.current_rule = engine_rule
            self._send_line(f"INFO strength {strength}")
            self.current_strength = strength
            self._send_line(f"INFO timeout_turn {timeout_turn}")
            self.current_timeout = timeout_turn
            self._send_line(f"INFO max_depth {max_depth}")
            self.current_depth = max_depth

            if ai_first:
                self._send_line("BEGIN")
                move_line, messages = self._read_ai_response(timeout=(timeout_turn / 1000.0) + 3.0)
                if move_line:
                    x, y = map(int, move_line.split(","))
                    return {"ai_move": [x, y], "eval": 0, "win_rate": 50.0}
            return {"ai_move": None, "eval": 0, "win_rate": 50.0}

    def _parse_message_info(self, messages):
        """Phân tích các dòng MESSAGE từ Rapfi để lấy Depth, Eval, Winrate, Time"""
        last_eval = 0
        last_depth = 0
        last_time = 0
        last_pv = ""
        
        # Regex mẫu Rapfi:
        # MESSAGE Depth 11-15 | Eval -488 | Node 1998 | Time 7ms | H6 G6
        depth_eval_pattern = re.compile(r"Depth\s+(\d+)(?:-\d+)?\s*\|\s*Eval\s+([+-]?\d+)\s*(?:\|\s*Node\s+\w+)?\s*\|\s*Time\s+(\d+)ms(?:\s*\|\s*(.*))?")
        
        for msg in messages:
            m = depth_eval_pattern.search(msg)
            if m:
                last_depth = int(m.group(1))
                last_eval = int(m.group(2))
                last_time = int(m.group(3))
                if m.group(4):
                    last_pv = m.group(4).strip()

        # Tính win rate từ eval centipawns: sigmoid function
        # Rapfi eval dương = lợi thế cho bên vừa được tính hoặc bên đi trước
        # Công thức sigmoid: winrate = 1 / (1 + 10^(-eval / 800)) * 100
        win_rate = 1.0 / (1.0 + math.exp(-last_eval / 300.0)) * 100.0
        win_rate = round(max(1.0, min(99.0, win_rate)), 1)
        
        return {
            "eval": last_eval,
            "win_rate": win_rate,
            "depth": last_depth,
            "time_ms": last_time,
            "pv": last_pv
        }

    def _read_ai_response(self, timeout=5.0):
        start = time.time()
        messages = []
        move_line = None
        move_re = re.compile(r"^\d+\s*,\s*\d+$")

        while time.time() - start < timeout:
            try:
                line = self.stdout_queue.get(timeout=0.05)
                if line.startswith("MESSAGE"):
                    messages.append(line)
                elif move_re.match(line):
                    move_line = line
                    break
                elif "ERROR" in line:
                    logger.error(f"Rapfi Error: {line}")
            except queue.Empty:
                if not self.running or (self.process and self.process.poll() is not None):
                    break

        return move_line, messages

    def get_ai_move(self, moves, board_size=15, rule=0, strength=60, timeout_turn=500, max_depth=8):
        """
        Gửi toàn bộ vị trí bàn cờ và yêu cầu nước đi tiếp theo.
        moves: list of [x, y, color] where color 1=Black, 2=White
        """
        turn_start_time = time.time()
        timeout_sec = max(0.5, timeout_turn / 1000.0)
        deadline = turn_start_time + timeout_sec

        is_caro_vn = (rule == 2)
        engine_rule = 0 if is_caro_vn else rule

        # Xử lý phân tích tình huống bàn cờ cho luật Caro Việt Nam
        if is_caro_vn:
            board = [[0] * board_size for _ in range(board_size)]
            for m in moves:
                board[m[1]][m[0]] = m[2]
            ai_color = (3 - moves[-1][2]) if moves else 1
            opp_color = 3 - ai_color

            # 1. AI có nước thắng thật ngay lập tức -> Thắng ván cờ!
            ai_immediate_wins = get_winning_moves(board, board_size, ai_color)
            if ai_immediate_wins:
                best_w = ai_immediate_wins[0]
                elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                logger.info(f"Caro VN: Tìm thấy nước thắng thật hợp lệ tại {best_w} sau {elapsed}ms")
                return {
                    "success": True,
                    "move": [best_w[0], best_w[1]],
                    "eval": 10000,
                    "win_rate": 100.0,
                    "depth": 1,
                    "time_ms": elapsed,
                    "pv": f"Win {best_w[0]},{best_w[1]}"
                }

            # 2. Đối thủ có nước thắng thật ngay lập tức -> Chặn khẩn cấp!
            opp_immediate_wins = get_winning_moves(board, board_size, opp_color)
            if opp_immediate_wins:
                valid_defenses = get_valid_defenses(board, board_size, ai_color, opp_color, opp_immediate_wins)
                if valid_defenses:
                    best_def = max(valid_defenses, key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color))
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.info(f"Caro VN: Phòng thủ nước thắng đối thủ tại {best_def} (trong số {len(valid_defenses)} phương án)")
                    return {
                        "success": True,
                        "move": [best_def[0], best_def[1]],
                        "eval": -250,
                        "win_rate": 45.0,
                        "depth": 2,
                        "time_ms": elapsed,
                        "pv": f"Defend {best_def[0]},{best_def[1]}"
                    }
                else:
                    desperate_def = opp_immediate_wins[0]
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.warning(f"Caro VN: Đối thủ có nhiều hướng thắng, chặn cầm cự tại {desperate_def}")
                    return {
                        "success": True,
                        "move": [desperate_def[0], desperate_def[1]],
                        "eval": -9000,
                        "win_rate": 1.0,
                        "depth": 2,
                        "time_ms": elapsed,
                        "pv": f"DesperateDefend {desperate_def[0]},{desperate_def[1]}"
                    }

            # 3. AI TẤN CÔNG THẮNG CƯỠNG BỨC (Bốn Mở / 2-ply / Nước Đôi VCT 3-ply)
            # 3.1 Bốn Mở (Open 4) -> 100% Thắng
            ai_open_fours = find_open_four_moves(board, board_size, ai_color)
            if ai_open_fours:
                best_o4 = max(ai_open_fours, key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color, bidirectional=True))
                elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                logger.info(f"Caro VN: Tạo Bốn Mở không thể chặn tại {best_o4} sau {elapsed}ms")
                return {
                    "success": True,
                    "move": [best_o4[0], best_o4[1]],
                    "eval": 9900,
                    "win_rate": 99.9,
                    "depth": 2,
                    "time_ms": elapsed,
                    "pv": f"OpenFour {best_o4[0]},{best_o4[1]}"
                }

            # 3.2 Thắng cưỡng bức 2-ply
            candidates = get_candidate_moves(board, board_size, distance=1)
            candidates.sort(key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color, bidirectional=True), reverse=True)
            for cand in candidates[:15]:
                is_forced, reason = verify_forced_win_in_2_ply(board, board_size, cand, ai_color)
                if is_forced:
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.info(f"Caro VN: Đã chứng minh thắng cưỡng bức tại {cand} ({reason}) sau {elapsed}ms")
                    return {
                        "success": True,
                        "move": [cand[0], cand[1]],
                        "eval": 9500,
                        "win_rate": 99.5,
                        "depth": 3,
                        "time_ms": elapsed,
                        "pv": f"ForcedWin {cand[0]},{cand[1]}"
                    }

            # 3.3 Thắng bằng Nước Đôi sát thủ (3-ply VCT Fork)
            for cand in candidates[:15]:
                is_fork, reason = verify_vct_fork_in_3_ply(board, board_size, cand, ai_color)
                if is_fork:
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.info(f"Caro VN: Tung đòn Nước Đôi/VCT sát thủ tại {cand} ({reason}) sau {elapsed}ms")
                    return {
                        "success": True,
                        "move": [cand[0], cand[1]],
                        "eval": 9200,
                        "win_rate": 99.0,
                        "depth": 4,
                        "time_ms": elapsed,
                        "pv": f"VCTFork {cand[0]},{cand[1]}"
                    }

            # 4. HÓA GIẢI CÁC ĐÒN NGUY HIỂM CỦA ĐỐI THỦ (Bốn Mở, Nước Đôi, Ba Mở)
            # 4.1 Đối thủ có nước tạo Bốn Mở -> BẮT BUỘC CHẶN NGAY!
            opp_open_fours = find_open_four_moves(board, board_size, opp_color)
            if opp_open_fours:
                best_block_o4 = max(opp_open_fours, key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color, bidirectional=True))
                elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                logger.info(f"Caro VN: Chặn khẩn cấp nước tạo Bốn Mở của đối thủ tại {best_block_o4}")
                return {
                    "success": True,
                    "move": [best_block_o4[0], best_block_o4[1]],
                    "eval": -300,
                    "win_rate": 45.0,
                    "depth": 2,
                    "time_ms": elapsed,
                    "pv": f"BlockOpenFour {best_block_o4[0]},{best_block_o4[1]}"
                }

            # 4.2 Đối thủ có Nước Đôi / VCT sát thủ -> BẮT BUỘC PHẢI HÓA GIẢI!
            opp_cands = get_candidate_moves(board, board_size, distance=1)
            opp_cands.sort(key=lambda c: evaluate_caro_vn_move(board, board_size, c, opp_color, bidirectional=False), reverse=True)
            opp_forks = []
            for oc in opp_cands[:25]:
                is_f, r = verify_vct_fork_in_3_ply(board, board_size, oc, opp_color)
                if is_f:
                    opp_forks.append((oc, r))

            if opp_forks:
                fork_targets = [f[0] for f in opp_forks]
                def_candidates = set(fork_targets)
                for fx, fy in fork_targets:
                    for dy in range(-1, 2):
                        for dx in range(-1, 2):
                            nx, ny = fx + dx, fy + dy
                            if 0 <= nx < board_size and 0 <= ny < board_size and board[ny][nx] == 0:
                                def_candidates.add((nx, ny))

                valid_def_forks = []
                for def_m in def_candidates:
                    board[def_m[1]][def_m[0]] = ai_color
                    rem_forks = [f for f in fork_targets if board[f[1]][f[0]] == 0 and verify_vct_fork_in_3_ply(board, board_size, f, opp_color)[0]]
                    board[def_m[1]][def_m[0]] = 0
                    if len(rem_forks) == 0:
                        valid_def_forks.append(def_m)

                if valid_def_forks:
                    best_def_fork = max(valid_def_forks, key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color, bidirectional=True))
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.info(f"Caro VN: Hóa giải thành công đòn Nước Đôi/VCT của đối thủ tại {best_def_fork} (trong số {len(valid_def_forks)} phương án)")
                    return {
                        "success": True,
                        "move": [best_def_fork[0], best_def_fork[1]],
                        "eval": -200,
                        "win_rate": 46.0,
                        "depth": 3,
                        "time_ms": elapsed,
                        "pv": f"DefendFork {best_def_fork[0]},{best_def_fork[1]}"
                    }
                else:
                    best_def_fork = opp_forks[0][0]
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.warning(f"Caro VN: Chiếm trực tiếp giao điểm Nước Đôi của đối thủ tại {best_def_fork}")
                    return {
                        "success": True,
                        "move": [best_def_fork[0], best_def_fork[1]],
                        "eval": -600,
                        "win_rate": 35.0,
                        "depth": 3,
                        "time_ms": elapsed,
                        "pv": f"BlockForkCenter {best_def_fork[0]},{best_def_fork[1]}"
                    }

            # 4.3 Đối thủ có nước thắng cưỡng bức 2-ply (Ba Mở nguy hiểm)
            opp_threats = []
            for c in opp_cands:
                is_f, r = verify_forced_win_in_2_ply(board, board_size, c, opp_color)
                if is_f:
                    opp_threats.append((c, r))

            if opp_threats:
                valid_defenses_2ply = []
                defense_pool = set(t[0] for t in opp_threats)
                for (tx, ty), _ in opp_threats:
                    for dy in range(-1, 2):
                        for dx in range(-1, 2):
                            nx, ny = tx + dx, ty + dy
                            if 0 <= nx < board_size and 0 <= ny < board_size and board[ny][nx] == 0:
                                defense_pool.add((nx, ny))

                for def_m in defense_pool:
                    board[def_m[1]][def_m[0]] = ai_color
                    rem_threats = [c for c in opp_cands if board[c[1]][c[0]] == 0 and verify_forced_win_in_2_ply(board, board_size, c, opp_color)[0]]
                    board[def_m[1]][def_m[0]] = 0
                    if len(rem_threats) == 0:
                        valid_defenses_2ply.append(def_m)

                if valid_defenses_2ply:
                    best_def = max(valid_defenses_2ply, key=lambda m: evaluate_caro_vn_move(board, board_size, m, ai_color, bidirectional=True))
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.info(f"Caro VN: Hóa giải đòn Ba Mở/2-ply của đối thủ tại {best_def} (trong số {len(valid_defenses_2ply)} phương án)")
                    return {
                        "success": True,
                        "move": [best_def[0], best_def[1]],
                        "eval": -180,
                        "win_rate": 47.0,
                        "depth": 3,
                        "time_ms": elapsed,
                        "pv": f"BlockOpen3 {best_def[0]},{best_def[1]}"
                    }
                else:
                    best_def = opp_threats[0][0]
                    elapsed = max(1, int((time.time() - turn_start_time) * 1000))
                    logger.warning(f"Caro VN: Chặn điểm đe dọa chính của đối thủ tại {best_def}")
                    return {
                        "success": True,
                        "move": [best_def[0], best_def[1]],
                        "eval": -800,
                        "win_rate": 30.0,
                        "depth": 3,
                        "time_ms": elapsed,
                        "pv": f"BlockThreat {best_def[0]},{best_def[1]}"
                    }

        with self.lock:
            self._drain_queue()

            # Cập nhật thông số nếu cần
            if board_size != self.current_size:
                self._send_line(f"START {board_size}")
                self._wait_for_line(lambda l: "OK" in l, timeout=2.0)
                self.current_size = board_size

            if engine_rule != self.current_rule:
                self._send_line(f"INFO rule {engine_rule}")
                self.current_rule = engine_rule

            if strength != self.current_strength:
                self._send_line(f"INFO strength {strength}")
                self.current_strength = strength

            if timeout_turn != self.current_timeout:
                self._send_line(f"INFO timeout_turn {timeout_turn}")
                self.current_timeout = timeout_turn

            if max_depth != self.current_depth:
                self._send_line(f"INFO max_depth {max_depth}")
                self.current_depth = max_depth

            # Gửi lệnh BOARD
            self._send_line("BOARD")
            for m in moves:
                x, y, c = m[0], m[1], m[2]
                self._send_line(f"{x},{y},{c}")
            self._send_line("DONE")

            # Tính toán thời gian còn lại cho lượt tìm kiếm
            remaining_time = max(0.2, deadline - time.time())
            move_line, messages = self._read_ai_response(timeout=remaining_time + 1.0)

            if not move_line:
                logger.warning("Không nhận được nước đi trong thời gian quy định, thử kiểm tra lại queue...")
                move_line, more_msgs = self._read_ai_response(timeout=0.5)
                messages.extend(more_msgs)

            info = self._parse_message_info(messages)

            coords = None
            if move_line:
                coords = [int(v.strip()) for v in move_line.split(",")]

            # NẾU LÀ CARO VN: Lọc và triệt tiêu bẫy Phantom Win
            if is_caro_vn:
                blocked_moves = []
                try:
                    while coords and is_phantom_win(board, board_size, coords[0], coords[1], ai_color):
                        time_left = deadline - time.time()
                        if time_left <= 0.1 or len(blocked_moves) >= 5:
                            logger.warning(f"Caro VN: Hết thời gian ({time_left:.2f}s) hoặc đã lọc 5 lần phantom win. Chọn nước dự phòng an toàn.")
                            fallback = find_safe_fallback_move(board, board_size, ai_color)
                            coords = [fallback[0], fallback[1]]
                            break

                        logger.warning(f"Caro VN: Bỏ qua nước thắng ảo bị chặn 2 đầu tại {coords}. Yêu cầu Rapfi tính lại (còn {time_left:.2f}s)...")
                        blocked_moves.append(coords)
                        self._send_line("YXBLOCK")
                        self._send_line(f"{coords[0]},{coords[1]}")
                        self._send_line("DONE")

                        self._send_line("BOARD")
                        for m in moves:
                            self._send_line(f"{m[0]},{m[1]},{m[2]}")
                        self._send_line("DONE")

                        move_line, msgs = self._read_ai_response(timeout=max(0.1, time_left))
                        if move_line:
                            coords = [int(v.strip()) for v in move_line.split(",")]
                            info = self._parse_message_info(msgs)
                        else:
                            logger.warning("Caro VN: Rapfi timeout khi tính lại, chọn nước dự phòng an toàn.")
                            fallback = find_safe_fallback_move(board, board_size, ai_color)
                            coords = [fallback[0], fallback[1]]
                            break

                    # KIỂM ĐỊNH CHẤT LƯỢNG NƯỚC ĐI (QUALITY GATE)
                    # Nếu Rapfi gợi ý một nước thụ động / sơ hở chết người trong khi bàn cờ có nước chiến thuật sống còn:
                    if coords:
                        valid_cands = [c for c in get_candidate_moves(board, board_size, distance=1) if not is_phantom_win(board, board_size, c[0], c[1], ai_color)]
                        if valid_cands:
                            best_tactical = max(valid_cands, key=lambda c: evaluate_caro_vn_move(board, board_size, c, ai_color, bidirectional=True))
                            best_tac_score = evaluate_caro_vn_move(board, board_size, best_tactical, ai_color, bidirectional=True)
                            rapfi_tac_score = evaluate_caro_vn_move(board, board_size, tuple(coords), ai_color, bidirectional=True)

                            # Kiểm tra nếu nước đi của Rapfi để đối thủ có thể tạo Open 4 hoặc VCT Fork ngay ở lượt sau:
                            board[coords[1]][coords[0]] = ai_color
                            opp_has_killer = bool(find_open_four_moves(board, board_size, opp_color) or find_fork_threats(board, board_size, opp_color))
                            board[coords[1]][coords[0]] = 0

                            # Nếu nước đi của Rapfi sơ hở để đối thủ có đòn sát thủ, HOẶC điểm chiến thuật quá chênh lệch:
                            if opp_has_killer or (best_tac_score > 1200.0 and rapfi_tac_score < 0.45 * best_tac_score):
                                logger.warning(f"Caro VN Quality Gate: Nước đi Rapfi {coords} (điểm {rapfi_tac_score:.1f}, sơ hở={opp_has_killer}) kém xa nước chiến thuật {best_tactical} (điểm {best_tac_score:.1f}). Đã tự động chuyển sang {best_tactical}!")
                                coords = [best_tactical[0], best_tactical[1]]
                                info["pv"] = f"TacticalOverride {coords[0]},{coords[1]}"
                finally:
                    if blocked_moves:
                        self._send_line("YXBLOCKRESET")

            # Kiểm tra tính hợp lệ cuối cùng của tọa độ
            if not coords or coords[0] < 0 or coords[0] >= board_size or coords[1] < 0 or coords[1] >= board_size:
                logger.warning("Tọa độ không hợp lệ, dùng nước dự phòng an toàn.")
                fallback = find_safe_fallback_move(board, board_size, ai_color) if is_caro_vn else (board_size // 2, board_size // 2)
                coords = [fallback[0], fallback[1]]
            elif is_caro_vn and board[coords[1]][coords[0]] != 0:
                logger.warning("Ô được chọn đã bị chiếm, dùng nước dự phòng an toàn.")
                fallback = find_safe_fallback_move(board, board_size, ai_color)
                coords = [fallback[0], fallback[1]]

            # Đảm bảo thời gian đo lường thực tế
            actual_elapsed = max(1, int((time.time() - turn_start_time) * 1000))
            if info.get("time_ms", 0) == 0:
                info["time_ms"] = actual_elapsed

            return {
                "success": True,
                "move": coords,
                **info
            }

    def stop(self):
        with self.lock:
            self._stop_process_internal()

# Test singleton instance
if __name__ == "__main__":
    controller = RapfiController()
    print("Test new game...")
    res = controller.new_game(board_size=15, rule=0, strength=70, timeout_turn=400, max_depth=6)
    print("New game result:", res)
    
    print("Test player plays (7,7) Black...")
    moves = [[7, 7, 1]]
    move_res = controller.get_ai_move(moves, board_size=15, rule=0, strength=70, timeout_turn=400, max_depth=6)
    print("AI move response:", move_res)
    controller.stop()
    print("Completed successfully!")
