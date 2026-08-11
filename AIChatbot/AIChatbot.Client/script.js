
const API_BASE_URL = "https://localhost:7001/api";

let token = localStorage.getItem("token");
let currentConversationId = null;

// ============================================================
// ELEMENTS
// ============================================================

const conversationList =
    document.getElementById("conversationList");

const messages =
    document.getElementById("messages");

const messageInput =
    document.getElementById("messageInput");

const sendBtn =
    document.getElementById("sendBtn");

const newChatBtn =
    document.getElementById("newChatBtn");

const logoutBtn =
    document.getElementById("logoutBtn");

const chatTitle =
    document.getElementById("chatTitle");

const statusText =
    document.getElementById("status");

// ============================================================
// LOGIN CHECK
// ============================================================

if (!token) {
    window.location.href = "login.html";
}

// ============================================================
// API REQUEST
// ============================================================

async function apiRequest(endpoint, options = {}) {

    try {

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,

                headers: {
                    "Content-Type": "application/json",

                    "Authorization":
                        `Bearer ${token}`,

                    ...(options.headers || {})
                }
            }
        );

        if (response.status === 401) {

            logout();

            return null;
        }

        return response;

    }
    catch (error) {

        console.error(
            "API request error:",
            error
        );

        throw error;
    }
}

// ============================================================
// READ API ERROR
// ============================================================

async function getApiError(response) {

    if (!response) {
        return "No response from server.";
    }

    try {

        const text =
            await response.text();

        if (!text) {

            return `Request failed with status ${response.status}.`;
        }

        try {

            const data =
                JSON.parse(text);

            if (data.message) {
                return data.message;
            }

            if (data.title) {
                return data.title;
            }

            if (data.error) {
                return data.error;
            }

            if (data.errors) {

                return Object.values(data.errors)
                    .flat()
                    .join(" ");
            }

            return `Request failed with status ${response.status}.`;

        }
        catch {

            return text;
        }

    }
    catch {

        return `Request failed with status ${response.status}.`;
    }
}

// ============================================================
// LOAD CONVERSATIONS
// ============================================================

async function loadConversations() {

    try {

        const response =
            await apiRequest(
                "/Chat/conversations"
            );

        if (!response || !response.ok) {

            console.error(
                "Unable to load conversations."
            );

            return;
        }

        const conversations =
            await response.json();

        conversationList.innerHTML = "";

        if (
            !conversations ||
            conversations.length === 0
        ) {

            const emptyMessage =
                document.createElement("div");

            emptyMessage.className =
                "empty-conversations";

            emptyMessage.textContent =
                "No conversations yet";

            conversationList.appendChild(
                emptyMessage
            );

            return;
        }

        conversations.forEach(
            conversation => {

                createConversationElement(
                    conversation
                );
            }
        );

        updateActiveConversation(
            currentConversationId
        );

    }
    catch (error) {

        console.error(
            "Load conversations error:",
            error
        );
    }
}

// ============================================================
// CREATE CONVERSATION ELEMENT
// ============================================================

function createConversationElement(conversation) {

    const item =
        document.createElement("div");

    item.className =
        "conversation-item";

    item.dataset.id =
        conversation.id;


    // --------------------------------------------------------
    // TITLE
    // --------------------------------------------------------

    const title =
        document.createElement("span");

    title.className =
        "conversation-title";

    title.textContent =
        conversation.title ||
        "Start a chat";


    // --------------------------------------------------------
    // ACTIONS
    // --------------------------------------------------------

    const actions =
        document.createElement("div");

    actions.className =
        "conversation-actions";


    // --------------------------------------------------------
    // EDIT / RENAME
    // --------------------------------------------------------

    const editButton =
        document.createElement("button");

    editButton.type =
        "button";

    editButton.className =
        "conversation-action edit";

    editButton.textContent =
        "✎";

    editButton.title =
        "Rename conversation";

    editButton.addEventListener(
        "click",
        async event => {

            event.preventDefault();
            event.stopPropagation();

            await renameConversation(
                conversation.id,
                conversation.title
            );
        }
    );


    // --------------------------------------------------------
    // DELETE
    // --------------------------------------------------------

    const deleteButton =
        document.createElement("button");

    deleteButton.type =
        "button";

    deleteButton.className =
        "conversation-action delete";

    deleteButton.textContent =
        "×";

    deleteButton.title =
        "Delete conversation";

    deleteButton.addEventListener(
        "click",
        async event => {

            event.preventDefault();
            event.stopPropagation();

            await deleteConversation(
                conversation.id
            );
        }
    );


    actions.appendChild(
        editButton
    );

    actions.appendChild(
        deleteButton
    );


    item.appendChild(
        title
    );

    item.appendChild(
        actions
    );


    // --------------------------------------------------------
    // OPEN CONVERSATION
    // --------------------------------------------------------

    item.addEventListener(
        "click",
        async () => {

            await loadConversation(
                conversation.id,
                conversation.title
            );
        }
    );


    conversationList.appendChild(
        item
    );
}

// ============================================================
// CREATE NEW CONVERSATION
// ============================================================

async function createConversation() {

    try {

        statusText.textContent =
            "Creating chat...";


        const response =
            await apiRequest(
                "/Chat/conversations",
                {
                    method: "POST",

                    body:
                        JSON.stringify({
                            title:
                                "Start a chat"
                        })
                }
            );


        if (!response || !response.ok) {

            const error =
                await getApiError(
                    response
                );

            console.error(
                "Create conversation error:",
                error
            );

            alert(
                `Unable to create conversation.\n${error}`
            );

            statusText.textContent =
                "Error";

            return;
        }


        const data =
            await response.json();


        currentConversationId =
            data.conversation.id;


        chatTitle.textContent =
            data.conversation.title ||
            "Start a chat";


        clearMessages();


        await loadConversations();


        updateActiveConversation(
            currentConversationId
        );


        statusText.textContent =
            "Ready";


        messageInput.focus();

    }
    catch (error) {

        console.error(
            "Create conversation error:",
            error
        );

        alert(
            "Unable to create conversation."
        );

        statusText.textContent =
            "Error";
    }
}

// ============================================================
// AUTOMATIC CONVERSATION TITLE
// ============================================================

async function generateConversationTitle(message) {

    if (!currentConversationId) {
        return;
    }

    const cleanMessage =
        message.trim();

    if (!cleanMessage) {
        return;
    }


    // Keep title short like ChatGPT.
    let title =
        cleanMessage
            .replace(/\s+/g, " ")
            .trim();


    if (title.length > 45) {

        title =
            title.substring(0, 45).trim() +
            "...";
    }


    // Do not rename if it already has
    // a meaningful title.

    const currentTitle =
        chatTitle.textContent.trim();


    if (
        currentTitle &&
        currentTitle !== "Start a chat" &&
        currentTitle !== "New Chat"
    ) {
        return;
    }


    try {

        const response =
            await apiRequest(
                `/Chat/conversations/${currentConversationId}`,
                {
                    method: "PUT",

                    body:
                        JSON.stringify({
                            title: title
                        })
                }
            );


        if (!response || !response.ok) {

            console.error(
                "Unable to automatically rename conversation."
            );

            return;
        }


        chatTitle.textContent =
            title;


        await loadConversations();


        updateActiveConversation(
            currentConversationId
        );

    }
    catch (error) {

        console.error(
            "Automatic title error:",
            error
        );
    }
}

// ============================================================
// RENAME CONVERSATION
// ============================================================

async function renameConversation(
    conversationId,
    currentTitle
) {

    const newTitle =
        prompt(
            "Enter new conversation name:",
            currentTitle ||
            "Start a chat"
        );


    if (newTitle === null) {
        return;
    }


    const trimmedTitle =
        newTitle.trim();


    if (!trimmedTitle) {

        alert(
            "Conversation name cannot be empty."
        );

        return;
    }


    if (
        trimmedTitle ===
        currentTitle
    ) {
        return;
    }


    try {

        statusText.textContent =
            "Renaming...";


        const response =
            await apiRequest(
                `/Chat/conversations/${conversationId}`,
                {
                    method: "PUT",

                    body:
                        JSON.stringify({
                            title:
                                trimmedTitle
                        })
                }
            );


        if (!response) {
            return;
        }


        if (!response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Rename failed:",
                error
            );


            alert(
                `Unable to rename conversation.\n${error}`
            );


            return;
        }


        if (
            Number(currentConversationId) ===
            Number(conversationId)
        ) {

            chatTitle.textContent =
                trimmedTitle;
        }


        await loadConversations();


        updateActiveConversation(
            conversationId
        );


        statusText.textContent =
            "Ready";

    }
    catch (error) {

        console.error(
            "Rename conversation error:",
            error
        );


        alert(
            "Unable to rename conversation."
        );


        statusText.textContent =
            "Ready";
    }
}

// ============================================================
// DELETE CONVERSATION
// ============================================================

async function deleteConversation(
    conversationId
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this conversation?"
        );


    if (!confirmed) {
        return;
    }


    try {

        statusText.textContent =
            "Deleting...";


        const response =
            await apiRequest(
                `/Chat/conversations/${conversationId}`,
                {
                    method: "DELETE"
                }
            );


        if (!response) {
            return;
        }


        if (!response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Delete failed:",
                error
            );


            alert(
                `Unable to delete conversation.\n${error}`
            );


            statusText.textContent =
                "Ready";


            return;
        }


        const wasCurrentConversation =
            Number(currentConversationId) ===
            Number(conversationId);


        if (wasCurrentConversation) {

            currentConversationId =
                null;

            chatTitle.textContent =
                "Start a chat";

            clearMessages();
        }


        await loadConversations();


        if (wasCurrentConversation) {

            const firstConversation =
                document.querySelector(
                    ".conversation-item"
                );


            if (firstConversation) {

                const id =
                    Number(
                        firstConversation.dataset.id
                    );


                const titleElement =
                    firstConversation.querySelector(
                        ".conversation-title"
                    );


                const title =
                    titleElement
                        ? titleElement.textContent
                        : "Start a chat";


                await loadConversation(
                    id,
                    title
                );

            }
            else {

                await createConversation();
            }
        }


        statusText.textContent =
            "Ready";

    }
    catch (error) {

        console.error(
            "Delete conversation error:",
            error
        );


        alert(
            "Unable to delete conversation."
        );


        statusText.textContent =
            "Error";
    }
}

// ============================================================
// LOAD CONVERSATION
// ============================================================

async function loadConversation(
    conversationId,
    title
) {

    try {

        currentConversationId =
            Number(conversationId);


        chatTitle.textContent =
            title ||
            "Start a chat";


        clearMessages();


        statusText.textContent =
            "Loading...";


        const response =
            await apiRequest(
                `/Chat/conversations/${conversationId}/messages`
            );


        if (!response || !response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Load conversation failed:",
                error
            );


            statusText.textContent =
                "Unable to load";


            return;
        }


        const messagesData =
            await response.json();


        messagesData.forEach(
            message => {

                addMessage(
                    message.sender,
                    message.content,
                    message.id,
                    message.createdAt
                );
            }
        );


        updateActiveConversation(
            conversationId
        );


        statusText.textContent =
            "Ready";


        messageInput.focus();


        scrollToBottom();

    }
    catch (error) {

        console.error(
            "Load conversation error:",
            error
        );


        statusText.textContent =
            "Unable to load";
    }
}

// ============================================================
// SEND MESSAGE
// ============================================================

async function sendMessage() {

    const message =
        messageInput.value.trim();


    if (!message) {
        return;
    }


    if (!currentConversationId) {

        alert(
            "Please create or select a conversation first."
        );

        return;
    }


    messageInput.value = "";


    autoResizeTextarea();


    sendBtn.disabled = true;

    messageInput.disabled = true;


    statusText.textContent =
        "AI is thinking...";


    showTypingIndicator();


    try {

        const response =
            await apiRequest(
                `/Chat/conversations/${currentConversationId}/messages`,
                {
                    method: "POST",

                    body:
                        JSON.stringify({
                            message:
                                message
                        })
                }
            );


        removeTypingIndicator();


        if (!response || !response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Chat API error:",
                error
            );


            alert(
                `Unable to send message.\n${error}`
            );


            statusText.textContent =
                "Error";


            return;
        }


        const data =
            await response.json();


        // ----------------------------------------------------
        // Reload conversation so every message has
        // its real database ID.
        // ----------------------------------------------------

        await loadConversation(
            currentConversationId,
            chatTitle.textContent
        );


        // ----------------------------------------------------
        // Automatically name "Start a chat"
        // using the first user message.
        // ----------------------------------------------------

        await generateConversationTitle(
            message
        );


        await loadConversations();


        updateActiveConversation(
            currentConversationId
        );


        statusText.textContent =
            "Ready";

    }
    catch (error) {

        removeTypingIndicator();


        console.error(
            "Send message error:",
            error
        );


        alert(
            "Unable to connect to the server."
        );


        statusText.textContent =
            "Connection error";
    }
    finally {

        sendBtn.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();

        autoResizeTextarea();
    }
}

// ============================================================
// ADD MESSAGE
// ============================================================

function addMessage(
    sender,
    content,
    messageId = null,
    createdAt = null
) {

    const welcome =
        document.querySelector(
            ".welcome-message"
        );


    if (welcome) {
        welcome.remove();
    }


    const wrapper =
        document.createElement("div");


    wrapper.className =
        "message-wrapper";


    const message =
        document.createElement("div");


    message.className =
        "message";


    const isUser =
        sender &&
        sender.toLowerCase() ===
        "user";


    if (isUser) {

        message.classList.add(
            "user-message"
        );

    }
    else {

        message.classList.add(
            "assistant-message"
        );
    }


    // --------------------------------------------------------
    // MESSAGE CONTENT
    // --------------------------------------------------------

    const contentElement =
        document.createElement("div");


    contentElement.className =
        "message-content";


    contentElement.textContent =
        content || "";


    message.appendChild(
        contentElement
    );


    // --------------------------------------------------------
    // TIME
    // --------------------------------------------------------

    const timeElement =
        document.createElement("div");


    timeElement.className =
        "message-time";


    timeElement.textContent =
        formatTime(createdAt);


    message.appendChild(
        timeElement
    );


    wrapper.appendChild(
        message
    );


    // --------------------------------------------------------
    // ACTIONS
    // --------------------------------------------------------

    const actions =
        document.createElement("div");


    actions.className =
        "message-actions";


    // ========================================================
    // USER MESSAGE
    // ========================================================

    if (isUser) {


        // ----------------------------------------------------
        // EDIT
        // ----------------------------------------------------

        const editButton =
            document.createElement("button");


        editButton.type =
            "button";


        editButton.className =
            "message-action";


        editButton.textContent =
            "Edit";


        editButton.title =
            "Edit message";


        editButton.addEventListener(
            "click",
            async event => {

                event.preventDefault();

                event.stopPropagation();


                if (!messageId) {

                    alert(
                        "This message is not saved yet."
                    );

                    return;
                }


                await editMessage(
                    messageId,
                    content
                );
            }
        );


        // ----------------------------------------------------
        // REGENERATE
        // ----------------------------------------------------

        const regenerateButton =
            document.createElement("button");


        regenerateButton.type =
            "button";


        regenerateButton.className =
            "message-action";


        regenerateButton.textContent =
            "Regenerate";


        regenerateButton.title =
            "Regenerate response";


        regenerateButton.addEventListener(
            "click",
            async event => {

                event.preventDefault();

                event.stopPropagation();


                if (!messageId) {

                    alert(
                        "This message does not have a database ID."
                    );

                    return;
                }


                await regenerateResponse(
                    messageId
                );
            }
        );


        actions.appendChild(
            editButton
        );


        actions.appendChild(
            regenerateButton
        );
    }


    // ========================================================
    // ASSISTANT MESSAGE
    // ========================================================

    else {

        const copyButton =
            document.createElement("button");


        copyButton.type =
            "button";


        copyButton.className =
            "message-action";


        copyButton.textContent =
            "Copy";


        copyButton.title =
            "Copy response";


        copyButton.addEventListener(
            "click",
            async event => {

                event.preventDefault();

                event.stopPropagation();


                await copyMessage(
                    content,
                    copyButton
                );
            }
        );


        actions.appendChild(
            copyButton
        );
    }


    wrapper.appendChild(
        actions
    );


    messages.appendChild(
        wrapper
    );


    scrollToBottom();
}

// ============================================================
// EDIT MESSAGE
// ============================================================

async function editMessage(
    messageId,
    currentContent
) {

    const newContent =
        prompt(
            "Edit your message:",
            currentContent
        );


    if (newContent === null) {
        return;
    }


    const trimmed =
        newContent.trim();


    if (!trimmed) {

        alert(
            "Message cannot be empty."
        );

        return;
    }


    if (
        trimmed ===
        currentContent.trim()
    ) {
        return;
    }


    try {

        statusText.textContent =
            "Editing...";


        sendBtn.disabled = true;

        messageInput.disabled = true;


        showTypingIndicator();


        const response =
            await apiRequest(
                `/Chat/messages/${messageId}`,
                {
                    method: "PUT",

                    body:
                        JSON.stringify({
                            message:
                                trimmed
                        })
                }
            );


        removeTypingIndicator();


        if (!response || !response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Edit error:",
                error
            );


            alert(
                `Unable to edit message.\n${error}`
            );


            return;
        }


        await loadConversation(
            currentConversationId,
            chatTitle.textContent
        );


        await loadConversations();


        updateActiveConversation(
            currentConversationId
        );


        statusText.textContent =
            "Ready";

    }
    catch (error) {

        removeTypingIndicator();


        console.error(
            "Edit message error:",
            error
        );


        alert(
            "Unable to edit message."
        );


        statusText.textContent =
            "Error";
    }
    finally {

        sendBtn.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();
    }
}

// ============================================================
// REGENERATE RESPONSE
// ============================================================

async function regenerateResponse(
    messageId
) {

    if (!messageId) {

        alert(
            "Unable to regenerate: message ID is missing."
        );

        return;
    }


    try {

        statusText.textContent =
            "Regenerating...";


        sendBtn.disabled = true;

        messageInput.disabled = true;


        showTypingIndicator();


        const response =
            await apiRequest(
                `/Chat/messages/${messageId}/regenerate`,
                {
                    method: "POST"
                }
            );


        removeTypingIndicator();


        if (!response) {
            return;
        }


        if (!response.ok) {

            const error =
                await getApiError(
                    response
                );


            console.error(
                "Regenerate API error:",
                response.status,
                error
            );


            alert(
                `Unable to regenerate response.\n${error}`
            );


            statusText.textContent =
                "Error";


            return;
        }


        await loadConversation(
            currentConversationId,
            chatTitle.textContent
        );


        await loadConversations();


        updateActiveConversation(
            currentConversationId
        );


        statusText.textContent =
            "Ready";

    }
    catch (error) {

        removeTypingIndicator();


        console.error(
            "Regenerate error:",
            error
        );


        alert(
            "Unable to regenerate response."
        );


        statusText.textContent =
            "Error";
    }
    finally {

        sendBtn.disabled = false;

        messageInput.disabled = false;

        messageInput.focus();
    }
}

// ============================================================
// COPY MESSAGE
// ============================================================

async function copyMessage(
    content,
    button
) {

    try {

        await navigator.clipboard.writeText(
            content
        );


        const oldText =
            button.textContent;


        button.textContent =
            "Copied";


        setTimeout(
            () => {

                button.textContent =
                    oldText;

            },
            1500
        );

    }
    catch (error) {

        console.error(
            "Copy failed:",
            error
        );


        // ----------------------------------------------------
        // Clipboard fallback
        // ----------------------------------------------------

        const textarea =
            document.createElement(
                "textarea"
            );


        textarea.value =
            content;


        textarea.style.position =
            "fixed";

        textarea.style.opacity =
            "0";


        document.body.appendChild(
            textarea
        );


        textarea.select();


        try {

            document.execCommand(
                "copy"
            );

        }
        catch (copyError) {

            console.error(
                "Fallback copy failed:",
                copyError
            );
        }


        textarea.remove();


        const oldText =
            button.textContent;


        button.textContent =
            "Copied";


        setTimeout(
            () => {

                button.textContent =
                    oldText;

            },
            1500
        );
    }
}

// ============================================================
// FORMAT TIME
// ============================================================

function formatTime(dateValue) {

    if (!dateValue) {
        return "";
    }


    const date =
        new Date(dateValue);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "";
    }


    return date.toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    );
}

// ============================================================
// TYPING INDICATOR
// ============================================================

function showTypingIndicator() {

    removeTypingIndicator();


    const wrapper =
        document.createElement("div");


    wrapper.id =
        "typingIndicator";


    wrapper.className =
        "message-wrapper";


    const indicator =
        document.createElement("div");


    indicator.className =
        "message assistant-message typing";


    indicator.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;


    wrapper.appendChild(
        indicator
    );


    messages.appendChild(
        wrapper
    );


    scrollToBottom();
}

// ============================================================
// REMOVE TYPING INDICATOR
// ============================================================

function removeTypingIndicator() {

    const indicator =
        document.getElementById(
            "typingIndicator"
        );


    if (indicator) {
        indicator.remove();
    }
}

// ============================================================
// CLEAR MESSAGES
// ============================================================

function clearMessages() {

    messages.innerHTML = `
        <div class="welcome-message">

            <div class="welcome-icon">
                AI
            </div>

            <h1>
                How can I help you?
            </h1>

            <p>
                Ask me anything and I'll try to help.
            </p>

        </div>
    `;
}

// ============================================================
// SCROLL TO BOTTOM
// ============================================================

function scrollToBottom() {

    requestAnimationFrame(
        () => {

            messages.scrollTo(
                {
                    top:
                        messages.scrollHeight,

                    behavior:
                        "smooth"
                }
            );
        }
    );
}

// ============================================================
// ACTIVE CONVERSATION
// ============================================================

function updateActiveConversation(
    conversationId
) {

    document
        .querySelectorAll(
            ".conversation-item"
        )
        .forEach(
            item => {

                item.classList.remove(
                    "active"
                );


                if (
                    conversationId !== null &&
                    Number(item.dataset.id) ===
                    Number(conversationId)
                ) {

                    item.classList.add(
                        "active"
                    );
                }
            }
        );
}

// ============================================================
// AUTO RESIZE TEXTAREA
// ============================================================

function autoResizeTextarea() {

    if (!messageInput) {
        return;
    }


    messageInput.style.height =
        "auto";


    messageInput.style.height =
        Math.min(
            messageInput.scrollHeight,
            180
        ) + "px";
}

// ============================================================
// LOGOUT
// ============================================================

function logout() {

    localStorage.removeItem(
        "token"
    );


    localStorage.removeItem(
        "user"
    );


    window.location.href =
        "login.html";
}

// ============================================================
// EVENTS
// ============================================================

if (newChatBtn) {

    newChatBtn.addEventListener(
        "click",
        async () => {

            await createConversation();
        }
    );
}


if (sendBtn) {

    sendBtn.addEventListener(
        "click",
        async () => {

            await sendMessage();
        }
    );
}


if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        logout
    );
}


if (messageInput) {

    messageInput.addEventListener(
        "keydown",
        async event => {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();

                await sendMessage();
            }
        }
    );


    messageInput.addEventListener(
        "input",
        autoResizeTextarea
    );
}

// ============================================================
// INITIALIZE CHAT
// ============================================================

async function initializeChat() {

    try {

        await loadConversations();


        const conversationItems =
            document.querySelectorAll(
                ".conversation-item"
            );


        if (
            conversationItems.length > 0
        ) {

            const firstConversation =
                conversationItems[0];


            const id =
                Number(
                    firstConversation.dataset.id
                );


            const titleElement =
                firstConversation.querySelector(
                    ".conversation-title"
                );


            const title =
                titleElement
                    ? titleElement.textContent
                    : "Start a chat";


            await loadConversation(
                id,
                title
            );


            return;
        }


        // ----------------------------------------------------
        // No conversations yet
        // ----------------------------------------------------

        await createConversation();

    }
    catch (error) {

        console.error(
            "Initialization error:",
            error
        );

        statusText.textContent =
            "Unable to initialize chat";
    }
}

// ============================================================
// START APPLICATION
// ============================================================

initializeChat();

