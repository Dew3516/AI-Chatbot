const chatBody = document.querySelector('.chat-body');
const messageInput = document.querySelector('.message-input');
const sendMessageButton = document.querySelector('#send-msg');
const fileInput = document.querySelector('#file-input');
const fileUploadWrapper = document.querySelector('.file-upload-wrapper');
const fileCancelBtn = document.querySelector("#file-cancel");
const chatbotToggler = document.querySelector("#chatbot-toggler");
const closeChat = document.querySelector("#close-chat");

//API Setup
const API_Key ='AIzaSyBwTVs6li_uP-XNF_tQCn00KV6IE5lYOUk';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${API_Key}`;
const userData = { message: null,
    file: {
        data: null,
        mime_type: null,
    }
  }

  const initialInputHeight = messageInput.scrollHeight;

//Create message element with dynamic content and return it
const createMessageElement = (content,...classes) => {
    const div = document.createElement('div');
    div.classList.add('message', ...classes);
    div.innerHTML = content;
    return div;
}

const generateBotResponse = async(incomingMessageDiv) => {
    const messageElement = incomingMessageDiv.querySelector('.message-text');

    //API request options
    const requestOptions = {
        method: 'POST',
        headers: {'Content-Type':"application/json"},
        body: JSON.stringify({
            contents: [{
                parts: [{text: userData.message}, ...(userData.file.data ?[{inline_data: userData.file }]: [])]
            }]
        })
    }

    try {
        //Fetch bot response from API
        const response = await fetch(API_URL, requestOptions);
        const data = await response.json();
        if(!response.ok) throw new Error (data.error.message);

        //Extract and display bot response text
        const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, '$1').trim();
        messageElement.innerText = apiResponseText;
    }catch (error) {
        //Handle error in API response 
        console.log(error);
        messageElement.innerText = error.message;
        messageElement.style.color = 'red';
    }finally{
        //Reset user's file data, removing thinking indicator and scroll chat to bottom 
        userData.file = {data: null, mime_type: null};
        if (fileUploadWrapper) {
             fileUploadWrapper.classList.remove("file-uploaded");
             const img = fileUploadWrapper.querySelector("img");
        if (img) img.src = "";
  }
        incomingMessageDiv.classList.remove('thinking');
        chatBody.scrollTo({top: chatBody.scrollHeight, behavior: 'smooth'});
    }
}

//Handle outgoing message
const handleOutgoingMessage = (e) => {
    e.preventDefault();
    userData.message = messageInput.value.trim();
    messageInput.value = '';
    fileUploadWrapper.classList.remove("file-uploaded");
    messageInput.dispatchEvent(new Event ("input"));


    //Create and display user message
    const messageContent = `<div class="message-text">${userData.message}</div>
                            ${userData.file.data ? `<img src="data:${userData.file.mime_type};base64,
                            ${userData.file.data}" class = "attachment"/>`  : ''}`;


    const outgoingMessageDiv = createMessageElement(messageContent, 'user-message');
    outgoingMessageDiv.querySelector(".message-text").textContent = userData.message;
    chatBody.appendChild(outgoingMessageDiv);
    chatBody.scrollTo({top: chatBody.scrollHeight, behavior: 'smooth'});
    
    //Simulate bot response with thinking indicator after a delay
    setTimeout(() => {
    const messageContent = ` <img src="src/chatbot.png" alt="Bot Icon" width="50" height="50" class="user-icon">
        <div class="message-text">
          <div class="thinking-indicator">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
          </div>
        </div>`;

    const incomingMessageDiv = createMessageElement(messageContent, 'bot-message','thinking');
    
    chatBody.appendChild(incomingMessageDiv);
    chatBody.scrollTo({top: chatBody.scrollHeight, behavior: 'smooth'});
    generateBotResponse(incomingMessageDiv);
    }, 600);
}
//handle Enter key press for send message
messageInput.addEventListener("keydown", (e) => {
    const userMessage = e.target.value.trim();
    if(e.key === "Enter" && userMessage && !e.shiftKey && window.innerWidth > 768) {
        handleOutgoingMessage(e);
    }
});


//Adjust input field height dynamically
messageInput.addEventListener("input", () => {
    messageInput.style.height = `${initialInputHeight}px`;
    messageInput.style.height = `${messageInput.scrollHeight}px`;
    document.querySelector(".chatform").style.borderRadius = messageInput.scrollHeight > initialInputHeight ?
    "15px" : "32px";
});

//Handle file input change and preview the selected file
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload =(e) => {
        
        fileUploadWrapper.querySelector("img").src = e.target.result;

        fileUploadWrapper.classList.add("file-uploaded");

        const base64String = e.target.result.split(',')[1];
        userData.file = { data: base64String, mime_type: file.type };
          fileInput.value = "";

        //Store file data in userdata
        userData.file ={
            data: base64String,
            mime_type: file.type
        }
        fileInput.value = '';
    }
    reader.readAsDataURL(file);
});

//cancle upload file
fileCancelBtn.addEventListener("click", () =>{
    userData.file = {};
    fileUploadWrapper.classList.remove("file-uploaded");

});


sendMessageButton.addEventListener("click",(e) => handleOutgoingMessage(e));
const fileUploadBtn = document.querySelector("#file-upload");
if (fileUploadBtn) {
  fileUploadBtn.addEventListener("click", () => fileInput.click());
}

chatbotToggler.addEventListener("click", () => document.body.classList.toggle("show-chatbot"));

closeChat.addEventListener("click", () => document.body.classList.remove("show-chatbot"));