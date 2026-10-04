"""
Caro Việt Nam (Chặn 2 đầu không tính thắng) - Rule Engine & Tactical Analyzer
Thống nhất 100% với giao diện web/app.js:
- Thắng khi có chuỗi >= 5 quân liên tiếp cùng màu và KHÔNG bị quân đối thủ chặn cả hai đầu.
- Mép bàn cờ hoặc ô trống không phải là quân đối thủ chặn.
- Chuỗi bị chặn 2 đầu không tính thắng nhưng ván cờ tiếp tục.
- Nước đi tạo 5 bị chặn ở hướng này nhưng tạo >= 5 mở ở hướng khác thì vẫn tính thắng.
"""
from typing import List, Tuple, Set, Optional, Dict, Any

DIRECTIONS = [(1, 0), (0, 1), (1, 1), (1, -1)]

def check_caro_vn_win(board: List[List[int]], board_size: int, x: int, y: int, color: int) -> bool:
    """
    Kiểm tra xem nước cờ tại (x, y) của quân 'color' có mang lại chiến thắng hay không.
    Theo đúng chuẩn Caro Việt Nam:
    - Có chuỗi >= 5 quân cùng màu liên tiếp đi qua (x, y).
    - Chuỗi đó KHÔNG bị quân đối phương (3 - color) chặn ở CẢ HAI ĐẦU.
    - Mép bàn cờ (hoặc ô trống) không tính là quân đối phương chặn.
    - Nếu có nhiều hướng đạt >= 5, chỉ cần 1 hướng không bị chặn 2 đầu là THẮNG.
    """
    if board[y][x] != color:
        return False

    opp = 3 - color
    for dx, dy in DIRECTIONS:
        # Hướng tiến
        fx, fy = x + dx, y + dy
        fc = 0
        while 0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == color:
            fc += 1
            fx += dx
            fy += dy

        # Hướng lùi
        bx, by = x - dx, y - dy
        bc = 0
        while 0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == color:
            bc += 1
            bx -= dx
            by -= dy

        count = 1 + fc + bc
        if count >= 5:
            head_blocked = (0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == opp)
            tail_blocked = (0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == opp)

            if head_blocked and tail_blocked:
                continue  # Bị chặn 2 đầu ở hướng này, tiếp tục xét hướng khác

            return True

    return False

def is_phantom_win(board: List[List[int]], board_size: int, x: int, y: int, color: int) -> bool:
    """
    Kiểm tra xem nước (x, y) có phải là 'thắng ảo' (phantom win) hay không:
    - Trong Freestyle Gomoku, nước này tạo ra chuỗi >= 5 (khiến Rapfi ngắt tìm kiếm vì tưởng đã thắng).
    - Nhưng theo luật Caro VN, nước này KHÔNG thắng (tất cả các hướng >= 5 đều bị chặn cả 2 đầu).
    """
    if board[y][x] != 0:
        return False

    board[y][x] = color
    creates_five = False
    for dx, dy in DIRECTIONS:
        fx, fy = x + dx, y + dy
        fc = 0
        while 0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == color:
            fc += 1
            fx += dx
            fy += dy
        bx, by = x - dx, y - dy
        bc = 0
        while 0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == color:
            bc += 1
            bx -= dx
            by -= dy
        if 1 + fc + bc >= 5:
            creates_five = True
            break

    if not creates_five:
        board[y][x] = 0
        return False

    real_win = check_caro_vn_win(board, board_size, x, y, color)
    board[y][x] = 0
    return not real_win

def get_candidate_moves(board: List[List[int]], board_size: int, distance: int = 2) -> List[Tuple[int, int]]:
    """
    Lấy các ô trống trong bán kính 'distance' quanh các quân cờ hiện có trên bàn.
    Nếu bàn cờ hoàn toàn trống, trả về ô trung tâm.
    """
    candidates = set()
    has_stones = False
    for y in range(board_size):
        for x in range(board_size):
            if board[y][x] != 0:
                has_stones = True
                for dy in range(-distance, distance + 1):
                    for dx in range(-distance, distance + 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < board_size and 0 <= ny < board_size and board[ny][nx] == 0:
                            candidates.add((nx, ny))
    if not has_stones:
        c = board_size // 2
        return [(c, c)]
    return list(candidates)

def get_winning_moves(board: List[List[int]], board_size: int, color: int, candidates: Optional[List[Tuple[int, int]]] = None) -> List[Tuple[int, int]]:
    """
    Tìm tất cả các ô trống mà nếu 'color' đánh vào, 'color' THẮNG NGAY LẬP TỨC.
    Tự động bao hàm 4 liên tiếp, 4 có khe trống (XX.XX, X.XXX), overline >= 6.
    """
    if candidates is None:
        candidates = get_candidate_moves(board, board_size, distance=1)

    wins = []
    for (x, y) in candidates:
        if board[y][x] != 0:
            continue
        board[y][x] = color
        if check_caro_vn_win(board, board_size, x, y, color):
            wins.append((x, y))
        board[y][x] = 0
    return wins

def get_valid_defenses(board: List[List[int]], board_size: int, defender_color: int, attacker_color: int, attacker_wins: List[Tuple[int, int]]) -> List[Tuple[int, int]]:
    """
    Tìm tất cả các nước đi của defender_color có thể hóa giải TOÀN BỘ các nước thắng ngay của attacker_color.
    Bao gồm cả:
    - Chiếm ô thắng của đối thủ (direct block)
    - Khóa đầu ngoài (outer-end block) khiến việc hoàn thành 5 của đối thủ bị chặn 2 đầu.
    """
    if not attacker_wins:
        return []

    # Tập hợp các ô ứng viên phòng thủ:
    # 1. Các ô mà đối thủ thắng ngay
    # 2. Các ô lân cận bán kính 2 quanh các ô thắng (để bắt được các nước khóa đầu ngoài như O XXXX . .)
    defense_candidates = set(attacker_wins)
    for (wx, wy) in attacker_wins:
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                nx, ny = wx + dx, wy + dy
                if 0 <= nx < board_size and 0 <= ny < board_size and board[ny][nx] == 0:
                    defense_candidates.add((nx, ny))

    valid_defenses = []
    for (dx, dy) in defense_candidates:
        if board[dy][dx] != 0:
            continue
        board[dy][dx] = defender_color
        remaining_wins = get_winning_moves(board, board_size, attacker_color)
        board[dy][dx] = 0
        if len(remaining_wins) == 0:
            valid_defenses.append((dx, dy))

    return valid_defenses

def is_open_four(board: List[List[int]], board_size: int, x: int, y: int, color: int) -> bool:
    """
    Kiểm tra xem nếu 'color' đánh vào (x, y) thì có tạo ra Bốn Mở (Open 4) hay không:
    - Bốn Mở tạo ra ít nhất 2 nước thắng hợp lệ ở lượt tiếp theo.
    - Đối thủ với 1 nước đi không thể nào hóa giải đồng thời cả 2 nước thắng này.
    - Do đó, Bốn Mở là thế cờ CHẮC CHẮN THẮNG 100% trong 1-2 nước.
    """
    if board[y][x] != 0:
        return False
    board[y][x] = color
    wins = get_winning_moves(board, board_size, color)
    opp = 3 - color
    can_defend = False
    if len(wins) >= 2:
        for wx, wy in wins:
            board[wy][wx] = opp
            rem = get_winning_moves(board, board_size, color)
            board[wy][wx] = 0
            if len(rem) == 0:
                can_defend = True
                break
    board[y][x] = 0
    return len(wins) >= 2 and not can_defend

def find_open_four_moves(board: List[List[int]], board_size: int, color: int, candidates: Optional[List[Tuple[int, int]]] = None) -> List[Tuple[int, int]]:
    """Tìm tất cả các ô trống có thể tạo thành Bốn Mở (Open 4) ngay lập tức cho 'color'"""
    if candidates is None:
        candidates = get_candidate_moves(board, board_size, distance=1)
    return [c for c in candidates if board[c[1]][c[0]] == 0 and is_open_four(board, board_size, c[0], c[1], color)]

def verify_forced_win_in_2_ply(board: List[List[int]], board_size: int, move: Tuple[int, int], ai_color: int) -> Tuple[bool, str]:
    """
    Kiểm chứng xem nước đi 'move' của AI có phải là Thắng Cưỡng Bức (Forced Win) 2-ply hay không.
    Mô phỏng mọi phản ứng của đối thủ:
    - Nếu đối thủ có nước thắng ngay lúc đó -> Đối thủ thắng trước, không phải forced win.
    - Nếu đối thủ có ít nhất 1 nước phòng thủ hợp lệ (kể cả khóa đầu ngoài) -> Chưa phải forced win.
    - Nếu mọi phản ứng của đối thủ đều KHÔNG THỂ cản AI thắng ở lượt kế tiếp -> ĐÃ CHỨNG MINH THẮNG CƯỠNG BỨC!
    """
    opp_color = 3 - ai_color
    mx, my = move
    if board[my][mx] != 0:
        return False, "occupied"

    board[my][mx] = ai_color

    # 1. Đã thắng ngay chưa?
    if check_caro_vn_win(board, board_size, mx, my, ai_color):
        board[my][mx] = 0
        return True, "immediate_win"

    # 2. AI tạo được bao nhiêu nước thắng cho lượt sau?
    ai_wins_next = get_winning_moves(board, board_size, ai_color)
    if not ai_wins_next:
        board[my][mx] = 0
        return False, "no_threat"

    # 3. Đối thủ có nước thắng ngay để phản công trước không?
    opp_wins_immediate = get_winning_moves(board, board_size, opp_color)
    if opp_wins_immediate:
        board[my][mx] = 0
        return False, "opponent_counter_wins"

    # 4. Đối thủ có nước phòng thủ nào hóa giải được TẤT CẢ các nước thắng của AI không?
    defenses = get_valid_defenses(board, board_size, opp_color, ai_color, ai_wins_next)
    board[my][mx] = 0

    if len(defenses) == 0:
        return True, f"forced_win_unblockable_{len(ai_wins_next)}_threats"
    else:
        return False, f"defendable_by_{len(defenses)}_moves"

def verify_vct_fork_in_3_ply(board: List[List[int]], board_size: int, move: Tuple[int, int], color: int) -> Tuple[bool, str]:
    """
    Kiểm chứng toàn diện xem nước 'move' của 'color' có phải là Đòn Nước Đôi / VCT sát thủ không thể hóa giải:
    Bao gồm:
    - Nước Đôi 4-4 (Double Four)
    - Nước Đôi 4-3 (Four + Open 3)
    - Nước Đôi 3-3 (Double Open 3 - Tạo 2 hàng ba mở cùng lúc)
    """
    opp = 3 - color
    mx, my = move
    if board[my][mx] != 0:
        return False, "occupied"

    board[my][mx] = color

    # 1. Thắng ngay
    if check_caro_vn_win(board, board_size, mx, my, color):
        board[my][mx] = 0
        return True, "immediate_win"

    # 2. Đối thủ có nước thắng trước ngay lúc này không?
    opp_wins = get_winning_moves(board, board_size, opp)
    if opp_wins:
        board[my][mx] = 0
        return False, "opp_counter_wins"

    cands_around = get_candidate_moves(board, board_size, distance=1)

    # TRƯỜNG HỢP 1: Có nước chiếu 4 (Đòn 4-4 hoặc 4-3)
    color_wins = get_winning_moves(board, board_size, color)
    if color_wins:
        defenses = get_valid_defenses(board, board_size, opp, color, color_wins)
        if not defenses:
            board[my][mx] = 0
            return True, "unblockable_fours"

        can_escape = False
        for dx, dy in defenses:
            board[dy][dx] = opp
            has_killer = False
            for cx, cy in cands_around:
                if board[cy][cx] == 0:
                    if is_open_four(board, board_size, cx, cy, color) or check_caro_vn_win(board, board_size, cx, cy, color):
                        has_killer = True
                        break
            board[dy][dx] = 0
            if not has_killer:
                can_escape = True
                break

        if not can_escape:
            board[my][mx] = 0
            return True, f"forced_win_vct_4_3_fork_over_{len(defenses)}_defenses"

    # TRƯỜNG HỢP 2: Đòn Nước Đôi 3-3 (Double Open 3)
    # Tìm tất cả các ô trống mà lượt sau color có thể tạo thành Bốn Mở (Open 4)
    open_4_targets = [c for c in cands_around if board[c[1]][c[0]] == 0 and is_open_four(board, board_size, c[0], c[1], color)]
    if len(open_4_targets) >= 2:
        def_pool = set(open_4_targets)
        for tx, ty in open_4_targets:
            for dy in range(-1, 2):
                for dx in range(-1, 2):
                    nx, ny = tx + dx, ty + dy
                    if 0 <= nx < board_size and 0 <= ny < board_size and board[ny][nx] == 0:
                        def_pool.add((nx, ny))

        can_opp_block_all = False
        for dx, dy in def_pool:
            board[dy][dx] = opp
            has_rem_o4 = False
            for tx, ty in open_4_targets:
                if (tx, ty) != (dx, dy) and is_open_four(board, board_size, tx, ty, color):
                    has_rem_o4 = True
                    break
            board[dy][dx] = 0
            if not has_rem_o4:
                can_opp_block_all = True
                break

        if not can_opp_block_all:
            board[my][mx] = 0
            return True, f"forced_win_3_3_fork_with_{len(open_4_targets)}_targets"

    board[my][mx] = 0
    return False, "defendable"

def find_fork_threats(board: List[List[int]], board_size: int, color: int, candidates: Optional[List[Tuple[int, int]]] = None) -> List[Tuple[Tuple[int, int], str]]:
    """Tìm tất cả các nước đi tạo Nước Đôi / VCT sát thủ cho 'color'"""
    if candidates is None:
        candidates = get_candidate_moves(board, board_size, distance=1)
    forks = []
    for c in candidates:
        if board[c[1]][c[0]] == 0:
            is_f, reason = verify_vct_fork_in_3_ply(board, board_size, c, color)
            if is_f:
                forks.append((c, reason))
    return forks

def _eval_single_direction_pattern(board: List[List[int]], board_size: int, x: int, y: int, color: int) -> float:
    """Đánh giá hình cờ tĩnh từ góc nhìn tấn công của 'color' tại ô (x, y)"""
    opp = 3 - color
    score = 0.0
    center = board_size / 2.0
    dist_center = abs(x - center) + abs(y - center)
    score += (board_size - dist_center) * 2.0

    board[y][x] = color
    for dx, dy in DIRECTIONS:
        fx, fy = x + dx, y + dy
        fc = 0
        while 0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == color:
            fc += 1
            fx += dx
            fy += dy

        bx, by = x - dx, y - dy
        bc = 0
        while 0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == color:
            bc += 1
            bx -= dx
            by -= dy

        cnt = 1 + fc + bc
        head_opp = (0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == opp)
        tail_opp = (0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == opp)
        head_empty = (0 <= bx < board_size and 0 <= by < board_size and board[by][bx] == 0)
        tail_empty = (0 <= fx < board_size and 0 <= fy < board_size and board[fy][fx] == 0)

        if head_opp and tail_opp:
            score -= 50.0  # Bị khóa cả 2 đầu, vô giá trị
        elif head_empty and tail_empty:
            if cnt >= 5:
                score += 20000.0  # Thắng thật mở 2 đầu
            elif cnt == 4:
                score += 8000.0   # Bốn Mở (Open 4) - chắc chắn thắng
            elif cnt == 3:
                score += 650.0    # Ba Mở (Open 3)
            elif cnt == 2:
                score += 60.0     # Hai Mở
        else:
            if cnt >= 5:
                # 5 quân nhưng chỉ bị chặn 1 đầu -> Vẫn tính thắng theo luật Caro VN!
                score += 20000.0
            elif cnt == 4:
                score += 900.0    # Bốn bị chặn 1 đầu (chiếu 4)
            elif cnt == 3:
                score += 120.0    # Ba bị chặn 1 đầu
            elif cnt == 2:
                score += 20.0

    board[y][x] = 0
    if is_phantom_win(board, board_size, x, y, color):
        score -= 5000.0
    return score

def evaluate_caro_vn_move(board: List[List[int]], board_size: int, move: Tuple[int, int], color: int, bidirectional: bool = True) -> float:
    """
    Đánh giá giá trị thế cờ toàn diện của một nước đi theo luật Caro VN.
    Tích hợp đánh giá 2 chiều (Công & Thủ):
    - Điểm Tấn Công: Giá trị nước đi mang lại cho bản thân (color).
    - Điểm Phòng Thủ: Mức độ nguy hiểm nếu đối thủ (opp) chiếm được ô này.
    """
    x, y = move
    opp = 3 - color
    score_atk = _eval_single_direction_pattern(board, board_size, x, y, color)
    if not bidirectional:
        return score_atk

    score_def = _eval_single_direction_pattern(board, board_size, x, y, opp)

    # Thưởng thêm nếu đối thủ đánh vào ô này sẽ tạo nước thắng hoặc bốn mở
    board[y][x] = opp
    opp_wins = get_winning_moves(board, board_size, opp)
    board[y][x] = 0
    if opp_wins:
        score_def += 1200.0 * len(opp_wins)

    return score_atk + 1.25 * score_def

def find_safe_fallback_move(board: List[List[int]], board_size: int, ai_color: int) -> Tuple[int, int]:
    """
    Tìm nước đi dự phòng an toàn và tối ưu nhất khi Rapfi gặp sự cố hoặc timeout:
    1. Không cho phép đối thủ thắng ngay ở lượt sau (nếu có nước cản được).
    2. Không rơi vào bẫy phantom win nếu có phương án tốt hơn.
    3. Đạt điểm thế cờ cao nhất theo evaluate_caro_vn_move (Công + Thủ).
    """
    opp_color = 3 - ai_color
    candidates = get_candidate_moves(board, board_size, distance=1)
    if not candidates:
        candidates = get_candidate_moves(board, board_size, distance=2)

    best_move = candidates[0]
    best_score = -float('inf')

    for (x, y) in candidates:
        if board[y][x] != 0:
            continue

        # Thử đặt quân AI
        board[y][x] = ai_color
        opp_wins = get_winning_moves(board, board_size, opp_color)
        board[y][x] = 0

        score = evaluate_caro_vn_move(board, board_size, (x, y), ai_color, bidirectional=True)

        # Trừ điểm cực nặng nếu để đối thủ thắng ngay ở lượt sau
        if len(opp_wins) > 0:
            score -= 100000.0 * len(opp_wins)

        # Trừ điểm nếu đây là thắng ảo (Rapfi bị ảo giác)
        if is_phantom_win(board, board_size, x, y, ai_color):
            score -= 5000.0

        if score > best_score:
            best_score = score
            best_move = (x, y)

    return best_move

