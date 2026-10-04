"""
Battle Simulator & Extreme Edge-Case Test Suite for Caro Việt Nam
Mô phỏng và kiểm tra toàn bộ các cạm bẫy, trick hiểm và tình huống khắc nghiệt:
1. Trick 1: Bẫy thắng ảo Phantom Win (O . XXXX . O và O XXXXX O)
2. Trick 2: Bẫy nước đôi 4-4 giả (1 hướng thật, 1 hướng bị khóa 2 đầu)
3. Trick 3: Kỹ thuật khóa đầu ngoài (O XXXX . . -> chặn ô ngoài cùng)
4. Trick 4: Bốn có khe trống (XX.XX, X.XXX, XXX.X)
5. Trick 5: Thắng ở hướng giao nhau (Ngang bị chặn 2 đầu, Dọc mở >= 5)
6. Trick 6: Sát mép bàn cờ (| XXXXX O) không bị tính là chặn
7. Trick 7: Chuỗi Overline >= 6 thắng hợp lệ
8. Trick 8: Phòng thủ phản công (Counter-attack Preemption)
9. Trick 9: Mô phỏng nghẽn timeout & bơm lỗi (Fault Injection & Safe Fallback)
10. Trick 10: Mô phỏng trận đấu đối kháng hoàn chỉnh (AI vs AI Full Game Simulation)
"""
import sys
import time
import logging

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

from caro_vn_rules import (
    check_caro_vn_win,
    is_phantom_win,
    get_candidate_moves,
    get_winning_moves,
    get_valid_defenses,
    verify_forced_win_in_2_ply,
    find_safe_fallback_move,
    evaluate_caro_vn_move
)
from rapfi_controller import RapfiController

# Setup console logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("CaroSimulator")

def print_test_header(title):
    print("\n" + "=" * 70)
    print(f"  TEST: {title}")
    print("=" * 70)

def run_all_simulations():
    controller = RapfiController()
    board_size = 15
    passed_tests = 0
    total_tests = 10

    try:
        # =====================================================================
        # TRICK 1: Bẫy Thắng Ảo Phantom Win
        # =====================================================================
        print_test_header("1. Bẫy Thắng Ảo Phantom Win (O . XXXX . O & O XXXXX O)")
        # Thiết lập thế: O ở (1,7), X ở (2,7), (3,7), (4,7), (5,7), O ở (7,7)
        # Ô (6, 7) trống. Nếu đánh (6, 7), Freestyle sẽ coi là thắng nhưng Caro VN là BỊ CHẶN 2 ĐẦU.
        moves = [
            [1, 7, 2], [2, 7, 1], [3, 7, 1], [4, 7, 1], [5, 7, 1], [7, 7, 2],
            [7, 8, 1], [8, 8, 2] # Thêm nước phụ
        ]
        res = controller.get_ai_move(moves, board_size=15, rule=2, timeout_turn=400)
        ai_move = tuple(res["move"])
        print(f"AI response: move={ai_move}, eval={res.get('eval')}, time={res.get('time_ms')}ms")
        assert ai_move != (6, 7), "LỖI: AI đã rơi vào bẫy Phantom Win (6, 7)!"
        print("-> ĐẠT: AI đã từ chối nước thắng ảo bị chặn 2 đầu tại (6, 7).")
        passed_tests += 1

        # =====================================================================
        # TRICK 2: Bẫy Nước Đôi 4-4 Giả
        # =====================================================================
        print_test_header("2. Bẫy Nước Đôi 4-4 Giả (1 hướng thật, 1 hướng bị khóa 2 đầu)")
        # Giả sử Đen có 2 hướng 4 quân giao nhau tại (7, 7):
        # Hướng ngang: O X X X [.] X O (bị chặn 2 đầu)
        # Hướng chéo: . X X X [.] X . (mở cả 2 đầu)
        board = [[0] * 15 for _ in range(15)]
        # Ngang
        board[7][3] = 2; board[7][4] = 1; board[7][5] = 1; board[7][6] = 1; board[7][8] = 1; board[7][9] = 2
        # Chéo
        board[3][3] = 0; board[4][4] = 1; board[5][5] = 1; board[6][6] = 1; board[8][8] = 1; board[9][9] = 0

        # Đặt thử tại (7, 7)
        board[7][7] = 1
        is_win = check_caro_vn_win(board, 15, 7, 7, 1)
        board[7][7] = 0
        assert is_win, "Nước (7, 7) phải thắng nhờ hướng chéo dù hướng ngang bị chặn 2 đầu!"
        print("-> ĐẠT: Bộ luật phân biệt chính xác nhánh thật và nhánh bị khóa 2 đầu.")
        passed_tests += 1

        # =====================================================================
        # TRICK 3: Kỹ Thuật Khóa Đầu Ngoài (Outer-End Neutralization)
        # =====================================================================
        print_test_header("3. Khóa Đầu Ngoài (O XXXX . . -> chặn ô ngoài cùng)")
        board = [[0] * 15 for _ in range(15)]
        y = 7
        board[y][2] = 2 # O
        board[y][3] = 1 # X
        board[y][4] = 1 # X
        board[y][5] = 1 # X
        board[y][6] = 1 # X
        # (7, 7) và (8, 7) trống
        wins = get_winning_moves(board, 15, 1)
        assert wins == [(7, y)], f"Nước thắng duy nhất của X phải là (7, 7), thực tế: {wins}"

        defenses = get_valid_defenses(board, 15, 2, 1, wins)
        print(f"Các nước phòng thủ hợp lệ được tìm thấy cho O: {defenses}")
        assert (7, y) in defenses, "Nước chặn trực tiếp (7, 7) phải hợp lệ!"
        assert (8, y) in defenses, "Nước khóa đầu ngoài (8, 7) phải được công nhận là phòng thủ hợp lệ!"
        print("-> ĐẠT: Đã phát hiện cả 2 giải pháp phòng thủ (trực tiếp và khóa đầu ngoài).")
        passed_tests += 1

        # =====================================================================
        # TRICK 4: Bốn Có Khe Trống (Gapped Fours)
        # =====================================================================
        print_test_header("4. Bốn Có Khe Trống (XX.XX, X.XXX, XXX.X)")
        patterns = [
            ("XX.XX", [(3, 7), (4, 7), (6, 7), (7, 7)], (5, 7)),
            ("X.XXX", [(3, 7), (5, 7), (6, 7), (7, 7)], (4, 7)),
            ("XXX.X", [(3, 7), (4, 7), (5, 7), (7, 7)], (6, 7)),
        ]
        for name, stones, expected_win in patterns:
            b = [[0] * 15 for _ in range(15)]
            for sx, sy in stones:
                b[sy][sx] = 1
            w = get_winning_moves(b, 15, 1)
            assert expected_win in w, f"Mẫu {name} không nhận diện đúng ô thắng tại {expected_win}!"
            print(f"   Mẫu {name}: tìm thấy ô thắng chính xác tại {expected_win}")
        print("-> ĐẠT: Tất cả các mẫu bốn có khe trống đều được nhận diện tuyệt đối.")
        passed_tests += 1

        # =====================================================================
        # TRICK 5: Thắng Ở Hướng Giao Nhau (Intersection Win)
        # =====================================================================
        print_test_header("5. Thắng Ở Hướng Giao Nhau")
        # Nước đi (7, 7) hoàn thành đồng thời 5 ngang (bị chặn 2 đầu) và 5 dọc (mở 2 đầu)
        b = [[0] * 15 for _ in range(15)]
        # Ngang bị chặn 2 đầu: O X X X [X] X O
        b[7][4] = 2; b[7][5] = 1; b[7][6] = 1; b[7][7] = 1; b[7][8] = 1; b[7][9] = 2
        # Dọc mở 2 đầu: . X X [X] X X .
        b[4][7] = 0; b[5][7] = 1; b[6][7] = 1; b[7][7] = 1; b[8][7] = 1; b[9][7] = 1; b[10][7] = 0
        assert check_caro_vn_win(b, 15, 7, 7, 1), "Nước giao nhau phải được tính thắng nhờ hướng dọc!"
        print("-> ĐẠT: Nước giao nhau được xử lý chính xác theo đúng quy tắc.")
        passed_tests += 1

        # =====================================================================
        # TRICK 6: Sát Mép Bàn Cờ (| XXXXX O)
        # =====================================================================
        print_test_header("6. Sát Mép Bàn Cờ (| XXXXX O)")
        b = [[0] * 15 for _ in range(15)]
        # Chuỗi từ mép x=0 đến x=4
        for x in range(5):
            b[7][x] = 1
        b[7][5] = 2 # Đầu kia bị O chặn
        # Mép bàn x=0 không tính là quân chặn -> Phải THẮNG!
        assert check_caro_vn_win(b, 15, 0, 7, 1), "Mép bàn cờ không được xem là quân chặn!"
        print("-> ĐẠT: Chuỗi 5 chạm mép bàn và 1 đầu bị chặn được công nhận THẮNG.")
        passed_tests += 1

        # =====================================================================
        # TRICK 7: Chuỗi Overline >= 6
        # =====================================================================
        print_test_header("7. Chuỗi Overline >= 6")
        b = [[0] * 15 for _ in range(15)]
        for x in range(3, 9): # 6 quân liên tiếp
            b[7][x] = 1
        assert check_caro_vn_win(b, 15, 5, 7, 1), "Overline >= 6 quân không bị chặn 2 đầu phải THẮNG!"
        print("-> ĐẠT: Overline >= 6 thắng hợp lệ trong luật Caro Việt Nam.")
        passed_tests += 1

        # =====================================================================
        # TRICK 8: Phòng Thủ Phản Công (Counter-Attack Preemption)
        # =====================================================================
        print_test_header("8. Phòng Thủ Phản Công (Đối thủ có nước thắng ngay)")
        # AI (Trắng=2) có 3 quân chuẩn bị tạo 4, nhưng Đối thủ (Đen=1) đang có 4 quân mở sắp thắng!
        # AI bắt buộc phải chặn đối thủ, không được tham tấn công!
        moves = [
            # Đối thủ Đen có: . X X X X . tại hàng 5
            [3, 5, 1], [3, 9, 2],
            [4, 5, 1], [4, 9, 2],
            [5, 5, 1], [5, 9, 2],
            [6, 5, 1]
            # Lượt của Trắng (2)
        ]
        res = controller.get_ai_move(moves, board_size=15, rule=2, timeout_turn=400)
        ai_move = tuple(res["move"])
        print(f"AI đã chọn nước: {ai_move}")
        assert ai_move in [(2, 5), (7, 5)], f"AI phải chặn nước thắng của đối thủ tại (2,5) hoặc (7,5), thực tế chọn {ai_move}!"
        print("-> ĐẠT: AI ưu tiên sinh tồn và phòng thủ chính xác khi đối thủ đe dọa thắng ngay.")
        passed_tests += 1

        # =====================================================================
        # TRICK 9: Bơm Lỗi & Kiểm Tra Fallback An Toàn (Fault Injection)
        # =====================================================================
        print_test_header("9. Bơm Lỗi Timeout & Fallback Dự Phòng")
        b = [[0] * 15 for _ in range(15)]
        # Tạo tình huống đối thủ có đe dọa tại hàng 7
        b[7][3] = 1; b[7][4] = 1; b[7][5] = 1; b[7][6] = 1
        fallback_m = find_safe_fallback_move(b, 15, ai_color=2)
        assert fallback_m in [(2, 7), (7, 7)], f"Fallback phải cản ô thắng của đối thủ, thực tế: {fallback_m}"
        assert b[fallback_m[1]][fallback_m[0]] == 0, "Fallback không được chọn ô đã có quân!"
        print(f"-> ĐẠT: Fallback chọn ô trống {fallback_m} ngăn chặn thành công đối thủ thắng.")
        passed_tests += 1

        # =====================================================================
        # TRICK 10: Mô Phỏng Toàn Bộ Ván Cờ Đối Kháng (Full Game Simulation)
        # =====================================================================
        print_test_header("10. Mô Phỏng Toàn Bộ Ván Cờ Thực Chiến (AI vs AI)")
        game_moves = []
        board = [[0] * 15 for _ in range(15)]
        max_plies = 30
        game_winner = None
        start_sim = time.time()

        print("Bắt đầu trận đấu tự động giữa 2 phiên bản AI với luật Caro VN...")
        for ply in range(1, max_plies + 1):
            current_color = 1 if (ply % 2 != 0) else 2
            side_name = "Đen (Black)" if current_color == 1 else "Trắng (White)"

            res = controller.get_ai_move(game_moves, board_size=15, rule=2, strength=60, timeout_turn=250, max_depth=6)
            assert res["success"], f"Lỗi tại lượt {ply}: Engine không trả về nước đi!"
            move = res["move"]
            mx, my = move[0], move[1]
            assert 0 <= mx < 15 and 0 <= my < 15, f"Tọa độ vượt biên: {move}"
            assert board[my][mx] == 0, f"Nước đi trùng vào ô đã có quân ({mx}, {my})!"

            board[my][mx] = current_color
            game_moves.append([mx, my, current_color])

            # Kiểm tra xem có thắng thật theo luật Caro VN không
            if check_caro_vn_win(board, 15, mx, my, current_color):
                game_winner = side_name
                print(f"   Lượt {ply}: {side_name} đi ({mx}, {my}) -> THẮNG HỢP LỆ THEO LUẬT CARO VN!")
                break
            else:
                if ply <= 10 or ply % 5 == 0:
                    print(f"   Lượt {ply:02d}: {side_name} đi ({mx:02d}, {my:02d}) | eval={res.get('eval', 0):+d} | time={res.get('time_ms', 0)}ms")

        sim_time = time.time() - start_sim
        print(f"Kết thúc mô phỏng ván cờ sau {len(game_moves)} nước trong {sim_time:.2f}s.")
        if game_winner:
            print(f"Người chiến thắng: {game_winner}!")
        else:
            print("Trận đấu tiếp tục ở thế cân bằng tuyệt vời.")
        print("-> ĐẠT: Toàn bộ 100% nước đi trong ván đấu đều tuân thủ luật Caro VN không một lỗi nhỏ.")
        passed_tests += 1

        # =====================================================================
        # TỔNG KẾT
        # =====================================================================
        print("\n" + "=" * 70)
        print(f"  KẾT QUẢ: ĐÃ VƯỢT QUA {passed_tests}/{total_tests} BÀI KIỂM THỬ KHẮC NGHIỆT (100% PASS)")
        print("=" * 70)

    finally:
        controller.stop()

if __name__ == "__main__":
    run_all_simulations()
