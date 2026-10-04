# Hướng Dẫn Sử Dụng Web Caro AI Rapfi (Truy Cập Mạng Nội Bộ LAN / Wi-Fi)

Hệ thống giao diện Web chơi cờ Caro luyện tập với siêu trí tuệ nhân tạo **Rapfi NNUE** — một trong những engine cờ Caro/Gomoku mạnh nhất thế giới hiện nay.

---

## 🚀 1. Cách Khởi Động Nhanh

1. **Cách 1 (Đơn giản nhất):** Nhấp đúp chuột vào file `chay_caro_web.bat` hoặc `run.bat`.
2. **Cách 2 (Bằng Terminal/PowerShell):**
   ```bash
   py server.py
   ```

Khi khởi động thành công, màn hình sẽ hiển thị thông báo:
```text
====================================================================
    🎮 CARO AI - RAPFI ENGINE WEB SERVER (MẠNG NỘI BỘ LAN/WIFI)
====================================================================
👉 Truy cập trên máy tính này : http://localhost:8000
👉 Truy cập từ ĐIỆN THOẠI / IPAD / MÁY KHÁC cùng mạng WiFi/LAN:
   ★ http://192.168.102.4:8000
--------------------------------------------------------------------
💡 Mở trình duyệt trên điện thoại hoặc quét mã QR trong giao diện để chơi!
====================================================================
```

---

## 📱 2. Cách Chơi Trên Điện Thoại / Máy Tính Bảng Qua Wi-Fi

1. Đảm bảo điện thoại hoặc iPad kết nối **cùng một mạng Wi-Fi** với máy tính đang chạy server.
2. Mở trình duyệt trên điện thoại (Safari, Chrome, v.v.), nhập địa chỉ IP hiển thị ở console (ví dụ: `http://192.168.102.4:8000`).
3. **Hoặc tiện lợi hơn:** Trên máy tính, bấm nút **"Mạng LAN"** ở góc trên bên phải màn hình để hiển thị **Mã QR**. Dùng camera điện thoại quét mã QR để vào chơi ngay lập tức mà không cần gõ địa chỉ IP!

---

## 🧠 3. Các Cấp Độ Khó Của AI Rapfi

Hệ thống được thiết kế 6 cấp độ phân tầng rõ rệt để luyện tập từ cơ bản đến đỉnh cao:

| Cấp độ | Tên gọi | Sức mạnh AI | Độ sâu (Depth) | Thời gian suy nghĩ | Mục tiêu luyện tập |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Cấp 1** | 🐣 **Tập sự** | 10% | 2 nước | ~150 ms | Làm quen với luật, AI thỉnh thoảng sơ hở, rất dễ thắng |
| **Cấp 2** | 🌱 **Dễ** | 30% | 4 nước | ~250 ms | AI biết công và thủ cơ bản, rèn luyện phản xạ nhìn bẫy |
| **Cấp 3** | ⚔️ **Trung bình** | 55% | 6 nước | ~450 ms | Trình độ phong trào: AI nhìn ra bẫy cờ 3 và 4, cân tài cân sức |
| **Cấp 4** | 🥋 **Kiện tướng** | 80% | 10 nước | ~800 ms | Tính toán sâu sắc, bẫy hiểm, phòng ngự chặt chẽ |
| **Cấp 5** | 👑 **Bậc thầy** | 92% | 14 nước | ~1500 ms | Khai cuộc chuẩn sách vở, công thủ toàn diện |
| **Cấp 6** | ⚡ **Vô địch Rapfi** | 100% | 20 nước | ~2500 ms | **Sức mạnh tối đa vô đối của mạng nơ-ron Rapfi NNUE** |
| **Tùy chỉnh** | ⚙️ **Custom** | Tự chọn | Tự chọn | Tự chọn | Có 3 thanh trượt để bạn tự điều chỉnh Sức mạnh, Độ sâu và Thời gian |

---

## ⚙️ 4. Các Tính Năng Đắc Lực Khi Luyện Tập

- **📊 Thanh Đánh Giá Thế Cờ (Eval Bar & Tỉ Lệ Thắng):**
  - Hiển thị trực quan tỉ lệ thắng (%) của bạn so với AI và điểm lợi thế Centipawns theo thời gian thực sau mỗi nước đi.
  - Giúp bạn lập tức nhận ra nước đi vừa rồi là nước hay (tỉ lệ thắng tăng) hay là nước sai lầm (blunder).
- **💡 Gợi Ý Nước Đi (Hint):**
  - Khi bạn phân vân chưa biết đi đâu, bấm nút **"Gợi Ý"** để Rapfi tính toán và chiếu điểm sáng màu xanh lá vào ô cờ tối ưu nhất.
- **↩️ Đi Lại (Undo):**
  - Thu hồi nước cờ vừa đi của cả bạn và AI để thử nghiệm các biến thể chiến thuật khác nhau.
- **🔄 Đổi Bên (Swap Sides):**
  - Chuyển đổi giữa cầm quân Đen (Đi trước) hoặc quân Trắng (Đi sau — AI đánh trước).
- **🎨 Đổi Kiểu Quân Cờ:**
  - Bấm công tắc để chuyển giữa **Quân Cờ Tròn 3D Cổ Điển** ⭘ và **Ký Hiệu X / O** truyền thống của cờ Caro Việt Nam.
- **🔢 Hiện Số Thứ Tự:**
  - Bật/tắt số thứ tự (1, 2, 3...) in trên từng quân cờ để dễ dàng theo dõi trình tự ván đấu.
- **🪵 Đổi Giao Diện Bàn Cờ:**
  - Hỗ trợ 3 phong cách bàn cờ: **Gỗ Sồi Tự Nhiên**, **Hắc Ngọc Obsidian Hiện Đại**, hoặc **Giấy Ô Ly Học Sinh**.
- **📜 Biên Bản Trận Đấu:**
  - Tự động ghi lại toàn bộ tọa độ nước đi theo chuẩn cờ quốc tế (A-O / 1-15).
- **🔊 Hiệu Ứng Âm Thanh & Nhạc Chúc Mừng Chiến Thắng:**
  - Tích hợp âm thanh đặt cờ bằng gỗ chân thực, tiếng chuông gợi ý.
  - Khi chiến thắng, hệ thống tự động tấu lên **bản nhạc Fanfare chúc mừng rực rỡ** kết hợp chuỗi chuông kim tuyến lung linh mô phỏng lễ trao cúp vinh quang (100% bằng Web Audio API, không tốn dung lượng tải).
- **🎉 Pháo Hoa & Popup Kết Thúc Ván Đấu (Game Over Modal):**
  - Ngay khi kết thúc ván (chỉ sau 250ms), hiệu ứng **pháo hoa kim tuyến (Confetti)** sẽ bùng nổ chúc mừng.
  - Một popup đẹp mắt hiển thị kèm thông số chi tiết: Số nước đã đi, Cấp độ AI, Tỉ số đối đầu (Thắng - Bại).
  - Có nút **"⚔️ Chơi Lại Ván Mới"** nổi bật to bản (hỗ trợ phím Space / Enter trên máy tính hoặc 1 chạm trên điện thoại) để vào ván mới ngay lập tức.
  - Hỗ trợ nút **"👀 Xem Bàn Cờ"** để xem lại thế cờ và nút **"⚙️ Đổi Độ Khó"** để đổi cấp độ AI nhanh chóng.

---

## 🕵️ 5. Chế Độ "Trợ Thủ Thực Chiến" (Mod Copy / Cheat AI Thực Tế)

Đây là chế độ đặc biệt dành cho bạn khi **đánh cờ ngoài đời thực với người khác** (trên bàn cờ thật, giấy ô ly, hoặc trên ứng dụng cờ khác) và muốn sử dụng bộ não đại kiện tướng của Rapfi NNUE làm trợ thủ ngầm chỉ điểm:

### 🌟 Cơ chế hoạt động:
- Bạn mở giao diện này trên điện thoại để bên cạnh bàn cờ thật.
- Khi đối thủ ngoài đời đánh nước nào, bạn chỉ việc **chạm vào ô đó trên màn hình điện thoại**.
- Rapfi NNUE sẽ lập tức tính toán với sức mạnh tối đa 100% và **chỉ điểm ngay nước cờ khắc chế hiểm hóc nhất**!

### 📋 Hướng dẫn sử dụng chi tiết:
1. **Chuyển sang chế độ Trợ Thủ:**
   - Ở thanh chế độ đầu trang bàn cờ, bấm vào tab **`🕵️ Trợ Thủ Thực Chiến (Mod Copy)`**.
2. **Chọn phe của bạn trong ván cờ thật:**
   - Bấm chọn **`X (Đi trước)`** nếu ngoài đời bạn cầm quân đi trước.
   - Bấm chọn **`O (Đi sau)`** nếu ngoài đời đối thủ đánh trước.
3. **Sao chép nhịp nhàng (Vòng lặp thực chiến):**
   - **Nếu bạn đi trước:** Rapfi sẽ lập tức chỉ điểm nước mở đầu (ví dụ: `H8`). Bảng chỉ điểm hiện tọa độ cực lớn, kèm vòng hào quang Radar nhấp nháy trên ô cờ. Sau khi bạn đánh vào bàn cờ thật, bấm nút **`✅ Đã Đánh Ô Này`**.
   - **Khi đối thủ ngoài đời đi:** Đối thủ đánh vào đâu, bạn chạm ngón tay vào đúng ô đó trên điện thoại.
   - **Rapfi phản công:** Ngay trong tích tắc (~1-2 giây), Rapfi đưa ra nước cờ tối ưu với tỉ lệ thắng cao ngất ngưởng. Bạn chỉ việc nhìn tọa độ và đánh theo ngoài đời thực!
4. **🛠️ Tính năng "Xếp Thế Cờ Dở Dang":**
   - Nếu bạn và đối thủ ngoài đời **đã đánh được vài nước trước đó** rồi mới mở app:
     1. Bấm nút **`🛠️ Xếp Thế Cờ Dở Dang`**.
     2. Dùng các công cụ cọ vẽ:
        - `✕ Đặt X`: Chấm các quân X đã có ngoài đời.
        - `◯ Đặt O`: Chấm các quân O đã có ngoài đời.
        - `🧹 Xóa ô`: Xóa các ô chấm nhầm.
     3. Tại ô chọn lượt: Chọn **`Đến lượt TÔI (AI tìm nước đi)`** hoặc **`Đến lượt ĐỐI THỦ ngoài đời`**.
     4. Bấm **`🚀 Xong & Bắt Đầu Chỉ Điểm`** — Rapfi sẽ tiếp quản bàn cờ và tính toán nước cờ thắng lợi tiếp theo!
5. **↩️ Lùi Nước & 🔄 Làm Ván Mới:**
   - Bấm **`↩️ Lùi Nước`** để lùi từng nước nếu bạn lỡ tay chạm nhầm ô của đối thủ.
   - Bấm **`🔄 Làm Ván Mới`** để dọn bàn cờ chuẩn bị cho trận đấu tiếp theo.

---

## 📜 6. Luật Chơi Hỗ Trợ

Trong phần Cài Đặt (⚙️), bạn có thể lựa chọn các luật chơi:
1. **Caro Việt Nam (Mặc định):** Luật truyền thống phổ biến tại Việt Nam — 5 quân liên tiếp nhưng **bị chặn cả 2 đầu bởi quân đối phương thì không tính thắng** (buộc phải có ít nhất 1 đầu mở).
2. **Gomoku Tự Do (Freestyle):** 5 quân trở lên liên tiếp (không phân biệt chặn 2 đầu) là thắng.
3. **Gomoku Tiêu Chuẩn (Standard):** Phải đúng chính xác 5 quân liên tiếp; hàng 6 quân trở lên (Overline) không tính thắng.
4. **Renju Quốc Tế:** Luật chuyên nghiệp có điểm cấm (3-3, 4-4, overline) đối với quân Đen (đi trước).
