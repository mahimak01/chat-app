 import 'https://cdn.jsdelivr.net/npm/emoji-picker-element@^1/index.js';

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chatMessageInput");
  const mic = document.getElementById("iconMic");
  const send = document.getElementById("iconSend");
  const chatBody = document.getElementById("chatBody");
  const chatHeader = document.getElementById("chatUserName");
  const emojiBtn = document.getElementById("iconEmoji");
  const userAddBtn = document.getElementById("iconAddUser");
  const chatUserIcon = document.getElementById("iconChatUser");
  const chatList = document.getElementById("chatList");
  const toggleBtn = document.getElementById("toggleBtn");
  const sidebar = document.getElementById("sidebar");
  const attachBtn = document.getElementById("iconAttach");
  const iconSearchChat = document.getElementById("iconSearchChat");
const modeToggle = document.getElementById("modeToggle");
const chatSearchInput = document.getElementById("chatSearch");

  let selectedUser = "mahima";
  let emojiBox = null;

  function createAvatar(name, size = 50) {
    const letter = name[0].toUpperCase();
    const colors = ["#fdb241", "#f655beff", "#55c0f6ff", "#eb5f5f", "#5ebc63", "#8f64db"];
    const bgColor = colors[name.length % colors.length];

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = `${size / 2}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, size / 2, size / 2);

    return canvas.toDataURL("image/png");
  }

  function renderUserList(filter = "") {
    chatList.innerHTML = "";
    const seen = new Set();

    for (let i = 0; i < localStorage.length; i++) {
      const name = localStorage.key(i);
          if (filter && !name.toLowerCase().includes(filter.toLowerCase())) continue;
   

      const messages = JSON.parse(localStorage.getItem(name)) || [];
      const lastMsg = messages.at(-1) || { text: "No messages", time: "" };

      const div = document.createElement("div");
      div.className = "list-group-item d-flex align-items-start gap-2";
      div.style.cursor = "pointer";
      div.innerHTML = `
        <img src="${createAvatar(name)}" class="rounded-circle" width="40" height="40">
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between">
            <strong>${name}</strong>
            <small>${lastMsg.time}</small>
          </div>
          <div class="text-truncate" style="max-width: 200px">${lastMsg.text}</div>
        </div>
      `;
      div.onclick = () => {
        selectedUser = name;
        loadChats(name);
          chatSearchInput.value = "";
        renderUserList();
      };
      chatList.appendChild(div);
    }
  }

chatSearchInput.addEventListener("input", () => {
  const searchTerm = chatSearchInput.value.trim().toLowerCase();
  renderUserList(searchTerm);
});
  function loadChats(user) {
    chatBody.innerHTML = "";
    chatHeader.innerText = user;
    chatUserIcon.src = createAvatar(user);

    const allMessages = [];

    for (let i = 0; i < localStorage.length; i++) {
      const sender = localStorage.key(i);
      const messages = JSON.parse(localStorage.getItem(sender)) || [];

      messages.forEach((msg, index) => {
        allMessages.push({ sender, ...msg, index });
      });
    }

    allMessages.sort((a, b) => new Date(" " + a.time) - new Date(" " + b.time));

    allMessages.forEach(msg => {
      const isCurrentUser = msg.sender === user;

      const messageDiv = document.createElement("div");
      messageDiv.className = `message ${isCurrentUser ? "received float-end" : "sent float-start"}`;
      messageDiv.style.background = isCurrentUser ? "#dcf8c6" : "#ffffff";
      messageDiv.style.position = "relative";

     messageDiv.innerHTML = `
  <div class="d-flex align-items-center mb-1 user-meta">
    <img src="${createAvatar(msg.sender, 30)}" class="rounded-circle me-2" width="28" height="28">
    <strong>${msg.sender}</strong>
  </div>
  <div class="message-content">${msg.text}</div>
  <span class="time d-block">${msg.time}</span>
  <span class="delete-msg" title="Delete">
    <i class="bi bi-chevron-compact-down text-dark delete" style="cursor:pointer;"></i>
  </span>
`;

      messageDiv.querySelector(".delete-msg").onclick = () => {
        Swal.fire({
          title: "Delete this message?",
          text: "Are you sure you want to delete it? This action cannot be undone.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#d33",
          cancelButtonColor: "#3085d6",
          confirmButtonText: "Yes, delete it"
        }).then((result) => {
          if (result.isConfirmed) {
            const arr = JSON.parse(localStorage.getItem(msg.sender));
            arr.splice(msg.index, 1);
            localStorage.setItem(msg.sender, JSON.stringify(arr));
            loadChats(selectedUser);
            renderUserList();
            Swal.fire("Deleted!", "Message has been deleted.", "success");
          }
        });
      };

      chatBody.appendChild(messageDiv);
    });

    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function saveMessage(text) {
    const messages = JSON.parse(localStorage.getItem(selectedUser)) || [];
    messages.push({
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    localStorage.setItem(selectedUser, JSON.stringify(messages));
  }

  input.oninput = () => {
    const typing = input.value.trim().length > 0;
    mic.style.display = typing ? "none" : "inline";
    send.style.display = typing ? "inline" : "none";
  };
send.onclick = () => {
  const text = input.value.trim();
  const preview = input.dataset.preview || ""; 
  if (!text && !preview) return;
  saveMessage(preview || text);
  input.value = "";
  delete input.dataset.preview;
  mic.style.display = "inline";
  send.style.display = "none";
  loadChats(selectedUser);
  renderUserList();
};


  // Also send message on Enter key
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") send.click();
  });

  userAddBtn.onclick = () => {
    const name = prompt("Enter a username:")?.trim();
    if (!name) return;
    if (localStorage.getItem(name)) return alert("User already exists.");
    localStorage.setItem(name, JSON.stringify([]));
    selectedUser = name;
    loadChats(name);
    renderUserList();
  };

  emojiBtn.onclick = () => {
    if (emojiBox) {
      emojiBox.remove();
      emojiBox = null;
      return;
    }

    emojiBox = document.createElement("emoji-picker");
    emojiBox.style.position = "absolute";
    emojiBox.style.bottom = "10%";
    emojiBox.style.left = "33%";
    emojiBox.style.zIndex = "1";
    emojiBox.style.background = "#f8f9fa";
    emojiBox.style.border = "1px solid #ccc";

    emojiBox.addEventListener("emoji-click", (event) => {
      input.value += event.detail.unicode;
      input.focus();
      emojiBox.remove();
      emojiBox = null;
    });

    document.body.appendChild(emojiBox);
  };

  // Tooltip and sidebar toggle
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  toggleBtn.onclick = () => sidebar.classList.toggle("collapsed");

  // Attach file feature
  const fileInput = document.createElement("input");
fileInput.type = "file";
fileInput.style.display = "none";

document.body.appendChild(fileInput);
attachBtn.onclick = () => fileInput.click();
fileInput.onchange = () => {
  const file = fileInput.files[0];
  if (!file) return;
  const fileURL = URL.createObjectURL(file);
  const fileName = file.name;
  const ext = fileName.split(".").pop().toLowerCase();
  let messageContent = "";
  if (["jpg", "jpeg", "png", "gif", "bmp", "webp"].includes(ext)) {
   messageContent = `
  <a href="${fileURL}" class="file-link" data-type="image" data-src="${fileURL}">
    <img src="${fileURL}" alt="${fileName}" style="max-width:50px; max-height:40px; border-radius:8px;" />
  </a>`;

  } 
   input.value = fileName;
  input.dataset.preview = messageContent;
  input.dispatchEvent(new Event("input"));
};
//light box
document.addEventListener("click", function (e) {
  const target = e.target.closest("a.file-link");

  // Only act on image type links
  if (target && target.dataset.type === "image") {
    e.preventDefault();
    const src = target.dataset.src;

    basicLightbox.create(`
      <img src="${src}" style="width:100%; max-width:500px; " />
    `).show();
  }
});



  // Search functionality
 if (iconSearchChat) {
  const searchInput = document.createElement("input");
  searchInput.placeholder = "Search messages...";
  searchInput.className = "form-control form-control-sm mt-2 mb-2 w-15 position-absolute z-1";
  searchInput.style.display = "none";
  searchInput.style.width = "15%";
  searchInput.style.left = "85%";
  searchInput.style.top = "15%";
  chatBody.parentElement.insertBefore(searchInput, chatBody);

  iconSearchChat.onclick = () => {
    const visible = searchInput.style.display === "block";
    searchInput.style.display = visible ? "none" : "block";
    searchInput.value = "";
    chatBody.querySelectorAll(".message").forEach(msg => {
      msg.style.display = "block";
      const contentEl = msg.querySelector(".message-content");
      if (contentEl && contentEl.dataset.original) {
        contentEl.innerHTML = contentEl.dataset.original;
      }
    });

    if (!visible) searchInput.focus();
  };

  // On input in search field
  searchInput.addEventListener("input", () => {
    const searchText = searchInput.value.trim().toLowerCase();
    const messages = chatBody.querySelectorAll(".message");
    let firstMatch = null;

    messages.forEach(msg => {
      const contentEl = msg.querySelector(".message-content");
      if (!contentEl) return;

      // Store original content once (for accurate restore)
      if (!contentEl.dataset.original) {
        contentEl.dataset.original = contentEl.innerHTML;
      }

      // Reset to original before applying highlights
      contentEl.innerHTML = contentEl.dataset.original;

      const originalText = contentEl.textContent.toLowerCase();
      if (searchText && originalText.includes(searchText)) {
        const regex = new RegExp(`(${searchText})`, "gi");
        contentEl.innerHTML = contentEl.innerHTML.replace(regex, `<mark>$1</mark>`);

        if (!firstMatch) firstMatch = msg;
      }
    });

    // Scroll to first matched message
    if (firstMatch) {
      firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

  // Dark/Light Mode Toggle
    modeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
  });
  chatUserIcon.src = createAvatar(selectedUser);
  loadChats(selectedUser);
  renderUserList();
});
 