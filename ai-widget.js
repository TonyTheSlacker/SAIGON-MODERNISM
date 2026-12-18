document.addEventListener("DOMContentLoaded", () => {
  // 1. NHÚNG CSS CHO GIAO DIỆN AI (Trực tiếp bằng JS để không cần sửa file styles.css)
  const style = document.createElement("style");
  style.innerHTML = `
    /* Nút nổi AI */
    .ai-fab {
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #70431a; /* Nâu cà phê đậm */
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      box-shadow: 0 10px 25px rgba(112, 67, 26, 0.35);
      cursor: pointer;
      z-index: 9999;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .ai-fab:hover {
      transform: translateY(-5px) scale(1.05);
      box-shadow: 0 15px 35px rgba(112, 67, 26, 0.45);
    }

    /* Khung Chat Glassmorphism */
    .ai-window {
      position: fixed;
      bottom: 105px;
      right: 30px;
      width: 360px;
      height: 520px;
      max-height: 80vh;
      background: rgba(250, 246, 240, 0.85); /* Trắng ngà vintage */
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(139, 90, 43, 0.2);
      border-radius: 28px;
      box-shadow: 0 20px 50px rgba(139, 90, 43, 0.15);
      display: flex;
      flex-direction: column;
      z-index: 9998;
      opacity: 0;
      pointer-events: none;
      transform: translateY(20px) scale(0.95);
      transform-origin: bottom right;
      transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
      overflow: hidden;
    }
    .ai-window.open {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0) scale(1);
    }

    /* Header Chat */
    .ai-header {
      padding: 20px;
      background: rgba(139, 90, 43, 0.08);
      border-bottom: 1px solid rgba(139, 90, 43, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ai-header-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 16px;
      color: #70431a;
      font-weight: bold;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ai-close {
      background: rgba(139, 90, 43, 0.1);
      border: none;
      color: #70431a;
      font-size: 18px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ai-close:hover {
      background: #991b1b;
      color: #fff;
    }

    /* Body Chat (Khu vực tin nhắn) */
    .ai-body {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .ai-msg {
      max-width: 85%;
      padding: 12px 18px;
      font-size: 14.5px;
      line-height: 1.6;
      animation: msgFadeIn 0.3s ease forwards;
    }
    @keyframes msgFadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .ai-msg.bot {
      align-self: flex-start;
      background: rgba(255, 255, 255, 0.8);
      color: #4a3827;
      border: 1px solid rgba(139, 90, 43, 0.15);
      border-radius: 20px 20px 20px 4px;
    }
    .ai-msg.user {
      align-self: flex-end;
      background: #70431a;
      color: #fff;
      border-radius: 20px 20px 4px 20px;
      box-shadow: 0 4px 12px rgba(112, 67, 26, 0.2);
    }

    /* Input Chat (Khu vực nhập chữ) */
    .ai-footer {
      padding: 16px 20px;
      background: rgba(255, 255, 255, 0.4);
      border-top: 1px solid rgba(139, 90, 43, 0.1);
      display: flex;
      gap: 12px;
    }
    .ai-input {
      flex: 1;
      padding: 14px 18px;
      border: 1px solid rgba(139, 90, 43, 0.25);
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.7);
      font-family: inherit;
      font-size: 14px;
      color: #4a3827;
      outline: none;
      transition: all 0.3s;
    }
    .ai-input:focus {
      border-color: #70431a;
      background: #fff;
      box-shadow: 0 0 0 4px rgba(112, 67, 26, 0.1);
    }
    .ai-send {
      background: #70431a;
      color: #fff;
      border: none;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      transition: all 0.2s;
    }
    .ai-send:hover {
      background: #5a3515;
      transform: scale(1.05);
    }
    
    /* Chỉnh thanh cuộn (Scrollbar) cho mềm mại */
    .ai-body::-webkit-scrollbar { width: 5px; }
    .ai-body::-webkit-scrollbar-track { background: transparent; }
    .ai-body::-webkit-scrollbar-thumb { background: rgba(139,90,43,0.2); border-radius: 10px; }
  `;
  document.head.appendChild(style);

  // 2. TẠO CẤU TRÚC HTML CHO AI WIDGET
  const aiContainer = document.createElement("div");
  aiContainer.innerHTML = `
    <!-- Nút Robot -->
    <div class="ai-fab" id="aiFab">
      <i class="fa-solid fa-robot"></i>
    </div>
    
    <!-- Cửa sổ Chat -->
    <div class="ai-window" id="aiWindow">
      <div class="ai-header">
        <div class="ai-header-title">
          <i class="fa-solid fa-sparkles" style="color: #c98a44;"></i> Trợ lý Di sản
        </div>
        <button class="ai-close" id="aiClose" title="Đóng chat"><i class="fa-solid fa-xmark"></i></button>
      </div>
      
      <div class="ai-body" id="aiBody">
        <div class="ai-msg bot">Chào bạn! Mình là Trợ lý AI của Saigon's French Architecture. Mình đã học thuộc lịch sử của các công trình kiến trúc. Bạn muốn hỏi về Dinh Độc Lập, Nhà thờ Đức Bà hay công trình nào?</div>
      </div>
      
      <div class="ai-footer">
        <input type="text" class="ai-input" id="aiInput" placeholder="Nhập câu hỏi của bạn..." autocomplete="off" />
        <button class="ai-send" id="aiSend"><i class="fa-solid fa-paper-plane"></i></button>
      </div>
    </div>
  `;
  document.body.appendChild(aiContainer);

  // 3. XỬ LÝ LÔ-GIC HOẠT ĐỘNG
  const fab = document.getElementById("aiFab");
  const aiWindow = document.getElementById("aiWindow");
  const closeBtn = document.getElementById("aiClose");
  const sendBtn = document.getElementById("aiSend");
  const inputField = document.getElementById("aiInput");
  const chatBody = document.getElementById("aiBody");

  // Đóng / Mở khung chat
  fab.addEventListener("click", () => aiWindow.classList.add("open"));
  closeBtn.addEventListener("click", () => aiWindow.classList.remove("open"));

  // Hàm in tin nhắn ra màn hình
  const addMessage = (text, sender) => {
    const msgDiv = document.createElement("div");
    msgDiv.className = `ai-msg ${sender}`;
    // Chuyển ký tự xuống dòng thành thẻ <br>
    msgDiv.innerHTML = text.replace(/\n/g, '<br>');
    chatBody.appendChild(msgDiv);
    // Tự động cuộn xuống cuối
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  // Hàm xử lý khi người dùng gửi tin
  const handleSend = () => {
    const text = inputField.value.trim();
    if (!text) return;
    
    // In tin nhắn của người dùng
    addMessage(text, "user");
    inputField.value = "";

    // Tự động trả lời sau 0.8 giây để tạo cảm giác AI đang "suy nghĩ"
    setTimeout(() => {
      let botReply = "Rất tiếc, thông tin này chưa có trong bộ nhớ của mình. Bạn có thể hỏi mình về: Dinh Độc Lập, Nhà thờ Đức Bà, Bưu điện Trung tâm, Tòa án Sài Gòn, hoặc Nhà hát Thành phố nhé!";
      const lowerText = text.toLowerCase();
      
      // KIỂM TRA TỪ KHÓA ĐỂ ĐƯA RA CÂU TRẢ LỜI TƯƠNG ỨNG
      if(lowerText.includes("dinh độc lập") || lowerText.includes("dinh doc lap")) {
         botReply = "Dinh Độc Lập do KTS Ngô Viết Thụ thiết kế, khởi công năm 1962 và khánh thành 31/10/1966. \n\nSự kiện nổi bật nhất là vào ngày 30/04/1975, xe tăng đã tiến vào Dinh, đánh dấu thời khắc thống nhất đất nước.";
      } 
      else if(lowerText.includes("nhà thờ") || lowerText.includes("nha tho") || lowerText.includes("đức bà")) {
         botReply = "Nhà thờ Đức Bà Sài Gòn do KTS Jules Bourard thiết kế, hoàn thành năm 1880. Công trình là sự kết hợp tuyệt đẹp giữa phong cách Roman và Gothic. Hiện tại nhà thờ đang trong quá trình đại trùng tu và dự kiến hoàn thành vào 2027.";
      } 
      else if(lowerText.includes("bưu điện") || lowerText.includes("buu dien")) {
         botReply = "Bưu điện Trung tâm Sài Gòn được xây dựng từ 1886–1891, là tác phẩm của kiến trúc sư Alfred Foulhoux. Kết cấu thép vòm mái bên trong được chế tạo tại Pháp và đưa sang Nam Kỳ lắp ráp.";
      }
      else if(lowerText.includes("nhà hát") || lowerText.includes("nha hat")) {
         botReply = "Nhà hát Thành phố do KTS Félix Olivier thiết kế, khánh thành năm 1900. Mặt tiền của nhà hát được trang trí vô cùng cầu kỳ theo phong cách Flamboyant/Beaux-Arts của Đệ tam Cộng hòa Pháp.";
      }
      else if(lowerText.includes("tòa án") || lowerText.includes("toa an") || lowerText.includes("pháp đình")) {
         botReply = "Tòa án Sài Gòn (Pháp đình Sài Gòn) được KTS Jules Bourard thiết kế và hoàn thành năm 1886. Công trình mang đậm nét Tân cổ điển đối xứng chuẩn mực, thể hiện sự uy nghiêm của pháp luật.";
      }
      else if(lowerText.includes("chào") || lowerText.includes("hello") || lowerText.includes("hi")) {
         botReply = "Chào bạn! Mình có thể giúp bạn tìm hiểu thông tin về các công trình kiến trúc tại Sài Gòn. Bạn tò mò về công trình nào?";
      }

      addMessage(botReply, "bot");
    }, 800);
  };

  // Gắn sự kiện click nút gửi và ấn Enter
  sendBtn.addEventListener("click", handleSend);
  inputField.addEventListener("keypress", (e) => {
    if(e.key === "Enter") handleSend();
  });
});