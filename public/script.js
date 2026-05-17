const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const submitBtn = form.querySelector('button[type="submit"]');

// Simpan riwayat percakapan untuk dikirim kembali ke API sebagai konteks
let conversation = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // 1. Tambahkan pesan user ke UI dan riwayat
  appendMessage("user", userMessage);
  conversation.push({ role: "user", text: userMessage });

  input.value = "";

  // Nonaktifkan input dan tombol saat menunggu respon
  input.disabled = true;
  submitBtn.disabled = true;

  // 2. Tampilkan pesan bot sementara "Thinking..."
  const thinkingMessage = appendMessage("bot", "Thinking...");

  try {
    // 3. Kirim riwayat percakapan ke backend
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) throw new Error("Failed to get response from server.");

    const data = await response.json();

    if (data.result) {
      // 4. Ganti teks "Thinking..." dengan balasan asli dari AI
      thinkingMessage.textContent = data.result;
      conversation.push({ role: "bot", text: data.result });
    } else {
      throw new Error("Sorry, no response received.");
    }
  } catch (error) {
    // 5. Penanganan error
    thinkingMessage.textContent =
      error.message || "Failed to get response from server.";
  } finally {
    // Aktifkan kembali UI
    input.disabled = false;
    submitBtn.disabled = false;
    input.focus();
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Mengembalikan elemen agar bisa diperbarui nanti
}
