import { Client } from "https://esm.sh/@gradio/client";

const imageInput = document.getElementById("imageInput");
const previewImage = document.getElementById("previewImage");
const previewText = document.getElementById("previewText");
const uploadContent = document.getElementById("uploadContent");
const uploadBox = document.getElementById("uploadBox");
const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const result = document.getElementById("result");
const statusText = document.getElementById("status");
const statusPill = document.getElementById("statusPill");
const spinner = document.getElementById("spinner");
const btnText = document.getElementById("btnText");

let selectedFile = null;

function setStatus(type, message, pillText) {
  statusText.textContent = message;
  statusPill.textContent = pillText;

  if (type === "loading") {
    statusPill.style.background = "rgba(243, 156, 18, 0.15)";
    statusPill.style.color = "#ffd27a";
    statusPill.style.border = "1px solid rgba(243, 156, 18, 0.35)";
  } else if (type === "success") {
    statusPill.style.background = "rgba(46, 204, 113, 0.14)";
    statusPill.style.color = "#8ef0b3";
    statusPill.style.border = "1px solid rgba(46, 204, 113, 0.35)";
  } else if (type === "error") {
    statusPill.style.background = "rgba(255, 99, 132, 0.14)";
    statusPill.style.color = "#ff9db1";
    statusPill.style.border = "1px solid rgba(255, 99, 132, 0.35)";
  } else {
    statusPill.style.background = "rgba(255, 255, 255, 0.08)";
    statusPill.style.color = "#d6def5";
    statusPill.style.border = "1px solid rgba(255, 255, 255, 0.14)";
  }
}

function previewFile(file) {
  selectedFile = file;

  if (!file) {
    previewImage.style.display = "none";
    previewImage.src = "";
    uploadContent.style.display = "block";
    previewText.textContent = "No image selected";
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.src = e.target.result;
    previewImage.style.display = "block";
    uploadContent.style.display = "none";
    previewText.textContent = "";
    result.textContent = "Your caption will appear here.";
    setStatus("idle", "Image ready. Click generate to continue.", "Ready");
  };
  reader.readAsDataURL(file);
}

function typeCaption(text) {
  result.textContent = "";
  let index = 0;

  const interval = setInterval(() => {
    result.textContent += text.charAt(index);
    index++;
    if (index >= text.length) {
      clearInterval(interval);
    }
  }, 28);
}

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  previewFile(file);
});

uploadBox.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadBox.classList.add("dragover");
});

uploadBox.addEventListener("dragleave", () => {
  uploadBox.classList.remove("dragover");
});

uploadBox.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadBox.classList.remove("dragover");

  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith("image/")) {
    imageInput.files = e.dataTransfer.files;
    previewFile(file);
  }
});

clearBtn.addEventListener("click", () => {
  selectedFile = null;
  imageInput.value = "";
  previewImage.src = "";
  previewImage.style.display = "none";
  uploadContent.style.display = "block";
  previewText.textContent = "No image selected";
  result.textContent = "Your caption will appear here.";
  setStatus("idle", "Waiting for image upload.", "Idle");
});

generateBtn.addEventListener("click", async () => {
  if (!selectedFile) {
    alert("Please select an image first.");
    return;
  }

  try {
    generateBtn.disabled = true;
    clearBtn.disabled = true;
    spinner.classList.remove("hidden");
    btnText.textContent = "Generating...";
    result.textContent = "";
    setStatus("loading", "Generating caption. Please wait...", "Processing");

    const client = await Client.connect("sadia2612/python");

    const response = await client.predict("/generate_caption", {
      image: selectedFile
    });

    const caption = Array.isArray(response.data) ? response.data[0] : response.data;

    typeCaption(caption);
    setStatus("success", "Caption generated successfully.", "Success");
  } catch (error) {
    console.error("API Error:", error);
    result.textContent = "Failed to generate caption.";
    setStatus("error", "Something went wrong while connecting to the backend.", "Error");
  } finally {
    generateBtn.disabled = false;
    clearBtn.disabled = false;
    spinner.classList.add("hidden");
    btnText.textContent = "Generate Caption";
  }
});

setStatus("idle", "Waiting for image upload.", "Idle");