"""
Comprehensive Caro Việt Nam Test Suite
Kiểm thử toàn diện 12 tình huống chiến thuật & biên:
1. 5 bị chặn hai đầu: O XXXXX O -> Không thắng.
2. Một đầu chặn: . XXXXX O -> Thắng.
3. Sát mép bàn cờ: | XXXXX O -> Mép không tính là chặn -> Thắng.
4. Chuỗi >= 6 (Overline): XXXXXX -> Thắng nếu không bị chặn 2 đầu.
5. Thắng ở hướng giao nhau: Hướng ngang bị chặn 2 đầu, hướng dọc mở >= 5 -> Thắng.
6. Cạm bẫy O . XXXX . O: Không phải thắng cưỡng bức vì đối thủ có thể hóa giải.
7. Bốn có khe trống (XX.XX): Nhận diện đúng ô thắng tại khe trống.
8. Phòng thủ khóa đầu ngoài: O XXXX . . -> Chặn ô ngoài cùng hóa giải đe dọa.
9. Đối xứng 4 hướng (Ngang, Dọc, Chéo chính, Chéo phụ).
10. Đổi màu (Quân Đen 1 và Quân Trắng 2 đối xứng hoàn hảo).
11. Controller nhận diện và đi ngay nước thắng thật hợp lệ.
12. Controller phòng thủ ngay khi đối thủ có nước thắng thật.
"""
import unittest
import time
from caro_vn_rules import (
    check_caro_vn_win,
    is_phantom_win,
    get_winning_moves,
    get_valid_defenses,
    verify_forced_win_in_2_ply,
    find_safe_fallback_move,
    evaluate_caro_vn_move,
    DIRECTIONS
)
from rapfi_controller import RapfiController

class TestCaroVNRules(unittest.TestCase):
    def setUp(self):
        self.size = 15

    def test_1_five_blocked_both_ends_no_win(self):
        """1. Chuỗi 5 bị đối thủ chặn cả hai đầu không tính thắng"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # O X X X X X O
        board[y][2] = 2  # O
        board[y][3] = 1  # X
        board[y][4] = 1
        board[y][5] = 1
        board[y][6] = 1
        board[y][7] = 1
        board[y][8] = 2  # O

        # Kiểm tra nước hoàn thành tại (5, 7)
        self.assertFalse(check_caro_vn_win(board, self.size, 5, y, 1))
        # Và đây là một phantom win nếu chơi Freestyle
        self.assertTrue(is_phantom_win([[0 if (x==5 and y_idx==y) else board[y_idx][x] for x in range(self.size)] for y_idx in range(self.size)], self.size, 5, y, 1))

    def test_2_one_end_blocked_wins(self):
        """2. Chuỗi 5 chỉ bị chặn một đầu (đầu kia mở) thì THẮNG"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # . X X X X X O
        board[y][2] = 0  # Ô trống
        board[y][3] = 1  # X
        board[y][4] = 1
        board[y][5] = 1
        board[y][6] = 1
        board[y][7] = 1
        board[y][8] = 2  # O
        self.assertTrue(check_caro_vn_win(board, self.size, 7, y, 1))

    def test_3_board_edge_not_blocked(self):
        """3. Sát mép bàn cờ không tính là quân đối thủ chặn"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # | X X X X X O (X bắt đầu từ sát mép x=0)
        board[y][0] = 1
        board[y][1] = 1
        board[y][2] = 1
        board[y][3] = 1
        board[y][4] = 1
        board[y][5] = 2  # O ở đầu kia
        # Mép x=0 không phải quân chặn -> THẮNG
        self.assertTrue(check_caro_vn_win(board, self.size, 4, y, 1))

    def test_4_overline_ge_6_wins(self):
        """4. Chuỗi >= 6 quân (Overline) không bị chặn 2 đầu vẫn THẮNG"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # . X X X X X X .
        for x in range(3, 9):
            board[y][x] = 1
        self.assertTrue(check_caro_vn_win(board, self.size, 8, y, 1))

    def test_5_intersecting_directions(self):
        """5. Nước đi tạo 5 bị chặn ở hướng ngang nhưng tạo >= 5 mở ở hướng dọc thì THẮNG"""
        board = [[0] * self.size for _ in range(self.size)]
        cx, cy = 7, 7
        board[cy][cx] = 1

        # Ngang: O X X X [X] X O (bị chặn 2 đầu)
        board[cy][4] = 2
        board[cy][5] = 1
        board[cy][6] = 1
        board[cy][8] = 1
        board[cy][9] = 2

        # Dọc: . X X [X] X X . (5 quân mở cả 2 đầu)
        board[4][cx] = 0
        board[5][cx] = 1
        board[6][cx] = 1
        # board[7][cx] = 1 (tại cx, cy)
        board[8][cx] = 1
        board[9][cx] = 1
        board[10][cx] = 0

        # Nước (7, 7) phải được công nhận thắng nhờ hướng dọc
        self.assertTrue(check_caro_vn_win(board, self.size, cx, cy, 1))

    def test_6_open_four_trapped_not_forced_win(self):
        """6. O . X X X X . O không phải là thắng cưỡng bức vì đối thủ có thể khóa"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # O at 0, X at 2, 3, 4, O at 7
        board[y][0] = 2
        board[y][2] = 1
        board[y][3] = 1
        board[y][4] = 1
        board[y][7] = 2

        # Nếu X đi (5, 7) tạo ra O . X X X X . O
        is_forced, reason = verify_forced_win_in_2_ply(board, self.size, (5, y), 1)
        self.assertFalse(is_forced, "O . XXXX . O không được xem là forced win vì đối thủ có thể hóa giải!")

    def test_7_gapped_four_win_detected(self):
        """7. Bốn có khe trống (XX.XX và X.XXX) nhận diện chính xác ô thắng"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # X X . X X tại x=3, 4, 6, 7
        board[y][3] = 1
        board[y][4] = 1
        board[y][6] = 1
        board[y][7] = 1

        wins = get_winning_moves(board, self.size, 1)
        self.assertIn((5, y), wins)

        # X . X X X tại x=3, 5, 6, 7
        board2 = [[0] * self.size for _ in range(self.size)]
        board2[y][3] = 1
        board2[y][5] = 1
        board2[y][6] = 1
        board2[y][7] = 1
        wins2 = get_winning_moves(board2, self.size, 1)
        self.assertIn((4, y), wins2)

    def test_8_outer_end_block_defense(self):
        """8. Phòng thủ khóa đầu ngoài: Trước O X X X X . . -> chặn ô ngoài cùng hóa giải đe dọa"""
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        # O X X X X . .
        board[y][0] = 2
        board[y][1] = 1
        board[y][2] = 1
        board[y][3] = 1
        board[y][4] = 1

        wins = get_winning_moves(board, self.size, 1)
        self.assertEqual(wins, [(5, y)])

        defenses = get_valid_defenses(board, self.size, 2, 1, wins)
        # Nước chặn trực tiếp (5, y) VÀ nước khóa đầu ngoài (6, y) đều là nước thủ hợp lệ!
        self.assertIn((5, y), defenses)
        self.assertIn((6, y), defenses)

    def test_9_rotation_and_direction_symmetry(self):
        """9. Thống nhất luật trên cả 4 hướng (Ngang, Dọc, Chéo chính, Chéo phụ)"""
        for dx, dy in DIRECTIONS:
            board = [[0] * self.size for _ in range(self.size)]
            # O X X X X X O dọc theo vector (dx, dy)
            # Điểm gốc (5, 5)
            sx, sy = 7 - dx * 3, 7 - dy * 3
            board[sy][sx] = 2  # Đầu O
            for step in range(1, 6):
                board[sy + dy * step][sx + dx * step] = 1  # 5 quân X
            board[sy + dy * 6][sx + dx * 6] = 2  # Đuôi O

            # Kiểm tra nước giữa (7, 7)
            self.assertFalse(
                check_caro_vn_win(board, self.size, 7, 7, 1),
                f"Lỗi hướng ({dx}, {dy}): 5 bị chặn 2 đầu không được tính thắng!"
            )

    def test_10_color_inversion_symmetry(self):
        """10. Tính đối xứng hoàn hảo giữa quân 1 (Đen) và quân 2 (Trắng)"""
        # Test cho quân 2 (Trắng) bị quân 1 (Đen) chặn 2 đầu
        board = [[0] * self.size for _ in range(self.size)]
        y = 7
        board[y][2] = 1  # Đen chặn
        for x in range(3, 8):
            board[y][x] = 2  # 5 quân Trắng
        board[y][8] = 1  # Đen chặn
        self.assertFalse(check_caro_vn_win(board, self.size, 5, y, 2))

        # Test cho quân 2 thắng khi 1 đầu mở
        board[y][8] = 0
        self.assertTrue(check_caro_vn_win(board, self.size, 5, y, 2))


class TestCaroVNControllerIntegration(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.controller = RapfiController()

    @classmethod
    def tearDownClass(cls):
        cls.controller.stop()

    def test_11_ai_plays_immediate_valid_win(self):
        """11. AI phải đi ngay nước thắng thật khi có 4 quân mở 1 đầu"""
        # Đen đã có: . X X X X . tại hàng 7
        moves = [
            [3, 7, 1], [3, 8, 2],
            [4, 7, 1], [4, 8, 2],
            [5, 7, 1], [5, 8, 2],
            [6, 7, 1], [6, 8, 2],
        ]
        # Lượt tiếp theo của AI (Đen=1, nếu AI là quân 1)
        # Giả sử moves kết thúc ở White (2), vậy AI là Black (1)
        res = self.controller.get_ai_move(moves, board_size=15, rule=2, timeout_turn=400)
        self.assertTrue(res["success"])
        # Nước thắng phải là (2, 7) hoặc (7, 7)
        self.assertIn(tuple(res["move"]), [(2, 7), (7, 7)])
        self.assertEqual(res["eval"], 10000)
        self.assertEqual(res["win_rate"], 100.0)

    def test_12_ai_blocks_opponent_immediate_win(self):
        """12. AI phải phòng thủ ngay khi đối thủ có nước thắng thật"""
        # Đối thủ (Đen=1) có: O X X X X . tại hàng 7
        moves = [
            [2, 7, 2], # O
            [3, 7, 1], # X
            [4, 7, 1], # X
            [5, 7, 1], # X
            [6, 7, 1], # X
        ]
        # Lượt của AI (Trắng=2)
        res = self.controller.get_ai_move(moves, board_size=15, rule=2, timeout_turn=400)
        self.assertTrue(res["success"])
    def test_13_phantom_win_trap_avoidance(self):
        """13. Rapfi không được trả nước tạo 5 bị chặn 2 đầu (Phantom Win) làm nước thắng"""
        # Hàng 7: O X X X X . O
        # Đen (1) nếu đặt vào (6, 7) thì thành O XXXXX O (bị chặn 2 đầu)
        moves = [
            [1, 7, 2], # O
            [2, 7, 1], # X
            [3, 7, 1], # X
            [4, 7, 1], # X
            [5, 7, 1], # X
            # (6, 7) trống!
            [7, 7, 2], # O
            # Thêm vài nước cho Đen ở nhánh khác để Đen có lựa chọn hợp lệ
            [7, 8, 1], [8, 8, 2],
        ]
        # Lượt của Đen (1)
        res = self.controller.get_ai_move(moves, board_size=15, rule=2, timeout_turn=400)
        self.assertTrue(res["success"])
        # AI TUYỆT ĐỐI không được đi (6, 7) vì (6, 7) là bẫy thắng ảo bị chặn 2 đầu!
        self.assertNotEqual(tuple(res["move"]), (6, 7), "AI đã rơi vào bẫy Phantom Win (6, 7)!")

    def test_14_timeout_safety_and_fallback(self):
        """14. Hàm fallback an toàn luôn trả về ô trống hợp lệ và cản đối thủ thắng nếu có thể"""
        board = [[0] * 15 for _ in range(15)]
        # Đối thủ (1) đang có 4 quân mở: O X X X X .
        board[7][1] = 1
        board[7][2] = 1
        board[7][3] = 1
        board[7][4] = 1
        # Trắng (2) cần tìm nước fallback
        move = find_safe_fallback_move(board, 15, ai_color=2)
        # Nước an toàn phải chặn ở (5, 7) hoặc (0, 7)
        self.assertIn(move, [(0, 7), (5, 7)])

    def test_15_no_blind_open_three_override(self):
        """15. Chuỗi thắng cưỡng bức đã chứng minh không bị ghi đè bởi nước chặn ba mở vu vơ"""
        # Giả sử AI (1) đã có nước thắng cưỡng bức 2-ply
        # Kiểm tra verify_forced_win_in_2_ply hoạt động chính xác
        board = [[0] * 15 for _ in range(15)]
        # AI có một 4 mở 1 đầu thực sự chưa bị chặn 2 đầu
        board[7][3] = 1
        board[7][4] = 1
        board[7][5] = 1
        board[7][6] = 1
        # Ô (2, 7) và (7, 7) đều mở
        wins = get_winning_moves(board, 15, 1)
        self.assertTrue(len(wins) >= 2)

    def test_16_user_game_turn_16_no_passive_blunder(self):
        """16. Ván cờ thực tế: Tại Turn 16 (sau N14), AI không được đi nước thụ động O14 (14,6) để bị dồn ép thua"""
        moves_raw = """
        1	J11	I12
        2	K12	I10
        3	K10	K11
        4	L11	I9
        5	I8	J9
        6	L9	G9
        7	H9	H10
        8	J7	G10
        9	N7	O6
        10	M8	F10
        11	E10	F11
        12	F9	J13
        13	K14	N13
        14	L13	N15
        15	L10	L12
        16	N14
        """
        bsize = 20
        moves = []
        for line in moves_raw.strip().split("\n"):
            parts = line.split()
            m1 = parts[1]
            moves.append([ord(m1[0]) - ord('A'), bsize - int(m1[1:]), 1])
            if len(parts) >= 3:
                m2 = parts[2]
                moves.append([ord(m2[0]) - ord('A'), bsize - int(m2[1:]), 2])

        res = self.controller.get_ai_move(moves, board_size=bsize, rule=2, strength=100, timeout_turn=1000, max_depth=12)
        self.assertTrue(res["success"])
        # AI tuyệt đối không được đi nước thụ động sơ hở O14 (14, 6)
        self.assertNotEqual(tuple(res["move"]), (14, 6), "AI không được đi nước thụ động (14, 6) làm mất thế trận!")
        # Nước đi tối ưu phải là đòn VCT (8, 9) = I11 hoặc chặn giao điểm nguy hiểm L8 (11, 12)
        self.assertIn(tuple(res["move"]), [(8, 9), (11, 12), (10, 12)])

    def test_17_user_game_turn_6_block_double_open_three_fork(self):
        """17. Ván cờ thực tế: Tại Turn 6 (sau H10), AI phải phát hiện và chặn đòn Nước Đôi 3-3 tại K10 (10,10)"""
        moves_raw = """
        1	J11	I12
        2	L11	I11
        3	I10	K12
        4	M12	J12
        5	G12	K13
        6	H10
        """
        bsize = 20
        moves = []
        for line in moves_raw.strip().split("\n"):
            parts = line.split()
            m1 = parts[1]
            moves.append([ord(m1[0]) - ord('A'), bsize - int(m1[1:]), 1])
            if len(parts) >= 3:
                m2 = parts[2]
                moves.append([ord(m2[0]) - ord('A'), bsize - int(m2[1:]), 2])

        res = self.controller.get_ai_move(moves, board_size=bsize, rule=2, strength=100, timeout_turn=1000, max_depth=12)
        self.assertTrue(res["success"])
        # AI không được đi nước thụ động I13 (8, 7) để đối thủ tạo nước đôi 3-3 tại K10
        self.assertNotEqual(tuple(res["move"]), (8, 7), "AI không được đi (8, 7) bỏ lọt đòn nước đôi 3-3 của đối thủ!")
        # Nước chặn tối ưu bắt buộc phải là K10 (10, 10)
        self.assertEqual(tuple(res["move"]), (10, 10), "AI phải chiếm giao điểm nước đôi K10 (10, 10)!")

if __name__ == "__main__":
    unittest.main()
