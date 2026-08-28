import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FaArrowLeft,
  FaPaperclip,
  FaPaperPlane,
  FaSmile,
  FaTimes,
  FaFileAlt,
  FaImage,
  FaTrash,
  FaEllipsisV,
  FaEdit,
  FaBan,
  FaUnlock,
  FaComments,
} from "react-icons/fa";


const API =
  "http://localhost:5000/api";


const EMOJIS = [
  "😀", "😃", "😄", "😁",
  "😂", "🤣", "😊", "😍",
  "🥰", "😘", "😎", "🤔",
  "😭", "😡", "👍", "👎",
  "❤️", "🔥", "🎉", "🙏",
];


function Chat({
  token,
  currentUser,
  setPage,
  openProfile,
}) {

  // ==========================================
  // STATES
  // ==========================================

  const [
    conversations,
    setConversations,
  ] = useState([]);

  const [
    followingUsers,
    setFollowingUsers,
  ] = useState([]);

  const [
    selectedChat,
    setSelectedChat,
  ] = useState(null);

  const [
    messages,
    setMessages,
  ] = useState([]);

  const [
    text,
    setText,
  ] = useState("");

  const [
    loadingChats,
    setLoadingChats,
  ] = useState(true);

  const [
    loadingMessages,
    setLoadingMessages,
  ] = useState(false);

  const [
    sending,
    setSending,
  ] = useState(false);

  const [
    deletingMessageId,
    setDeletingMessageId,
  ] = useState(null);

  const [
    showEmojiPicker,
    setShowEmojiPicker,
  ] = useState(false);

  const [
    selectedFile,
    setSelectedFile,
  ] = useState(null);

  const [
    previewImage,
    setPreviewImage,
  ] = useState(null);

  const [
    showChatMenu,
    setShowChatMenu,
  ] = useState(false);

  const [
    selectedMessageId,
    setSelectedMessageId,
  ] = useState(null);

  const [
    editingMessageId,
    setEditingMessageId,
  ] = useState(null);

  const [
    editingText,
    setEditingText,
  ] = useState("");

  const [
    savingEdit,
    setSavingEdit,
  ] = useState(false);

  const [
    deletingChat,
    setDeletingChat,
  ] = useState(false);

  const [
    blockedUsers,
    setBlockedUsers,
  ] = useState([]);

  const [
    blockLoading,
    setBlockLoading,
  ] = useState(false);


  // ==========================================
  // REFS
  // ==========================================

  const fileInputRef =
    useRef(null);

  const messagesEndRef =
    useRef(null);


  // ==========================================
  // GET OTHER USER
  // ==========================================

  const getOtherUser =
    (conversation) => {

      if (
        !conversation?.participants
      ) {
        return null;
      }

      return conversation
        .participants
        .find(
          (user) => {

            const userId =
              typeof user === "object"
                ? user._id
                : user;

            return (
              String(userId) !==
              String(currentUser?._id)
            );
          }
        );
    };


  // ==========================================
  // OTHER USER
  // ==========================================

  const otherUser =
    selectedChat
      ? getOtherUser(selectedChat)
      : null;


  // ==========================================
  // BLOCK CHECK
  // ==========================================

  const isUserBlocked =
    (userId) => {

      if (!userId) {
        return false;
      }

      return blockedUsers.some(
        (id) =>
          String(id) ===
          String(userId)
      );
    };


  const selectedUserIsBlocked =
    otherUser?._id
      ? isUserBlocked(
          otherUser._id
        )
      : false;


  // ==========================================
  // LOAD CONVERSATIONS
  // ==========================================

  const loadConversations =
    async () => {

      if (!token) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/chats`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to load chats"
          );
        }

        setConversations(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {

        console.error(
          "LOAD CHATS ERROR:",
          error
        );

      }
    };


  // ==========================================
  // LOAD FOLLOWING USERS
  // ==========================================

  const loadFollowingUsers =
    async () => {

      if (
        !token ||
        !currentUser?._id
      ) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/users/${currentUser._id}`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          return;
        }

        const users =
          data.following ||
          data.user?.following ||
          [];

        setFollowingUsers(
          Array.isArray(users)
            ? users.filter(
                (user) =>
                  typeof user === "object"
              )
            : []
        );

      } catch (error) {

        console.error(
          "LOAD FOLLOWING ERROR:",
          error
        );
      }
    };


  // ==========================================
  // LOAD BLOCKED USERS
  // ==========================================

  const loadBlockedUsers =
    async () => {

      if (!token) {
        return;
      }

      try {

        const response =
          await fetch(
            `${API}/chats/blocked`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        if (!response.ok) {
          return;
        }

        const data =
          await response.json();

        const users =
          Array.isArray(data)
            ? data
            : data.blockedUsers || [];

        setBlockedUsers(
          users.map(
            (user) =>
              typeof user === "object"
                ? user._id
                : user
          )
        );

      } catch (error) {

        console.error(
          "LOAD BLOCKED USERS ERROR:",
          error
        );
      }
    };


  // ==========================================
  // LOAD MESSAGES
  // ==========================================

  const loadMessages =
    async (conversationId) => {

      if (!conversationId) {
        return;
      }

      try {

        setLoadingMessages(true);

        const response =
          await fetch(
            `${API}/chats/${conversationId}/messages`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to load messages"
          );
        }

        setMessages(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {

        console.error(
          "LOAD MESSAGES ERROR:",
          error
        );

        setMessages([]);

      } finally {

        setLoadingMessages(false);
      }
    };


  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {

    const loadData =
      async () => {

        if (!token) {
          return;
        }

        setLoadingChats(true);

        await Promise.all([
          loadConversations(),
          loadFollowingUsers(),
          loadBlockedUsers(),
        ]);

        setLoadingChats(false);
      };

    loadData();

  }, [
    token,
    currentUser?._id,
  ]);


  // ==========================================
  // LOAD SELECTED CHAT
  // ==========================================

  useEffect(() => {

    if (
      selectedChat?._id
    ) {

      loadMessages(
        selectedChat._id
      );

      setSelectedMessageId(null);

    } else {

      setMessages([]);
    }

  }, [
    selectedChat?._id,
    token,
  ]);


  // ==========================================
  // AUTO SCROLL
  // ==========================================

  useEffect(() => {

    messagesEndRef.current
      ?.scrollIntoView({
        behavior: "smooth",
      });

  }, [
    messages,
    selectedFile,
  ]);


  // ==========================================
  // OPEN CHAT WITH USER
  // ==========================================

  const openChatWithUser =
    async (user) => {

      if (
        !user?._id ||
        !token
      ) {
        return;
      }

      try {

        const existingConversation =
          conversations.find(
            (conversation) => {

              const chatUser =
                getOtherUser(
                  conversation
                );

              return (
                String(chatUser?._id) ===
                String(user._id)
              );
            }
          );

        if (
          existingConversation
        ) {

          setSelectedChat(
            existingConversation
          );

          setShowEmojiPicker(false);
          setSelectedFile(null);
          setPreviewImage(null);
          setShowChatMenu(false);
          setSelectedMessageId(null);

          return;
        }

        const response =
          await fetch(
            `${API}/chats/${user._id}`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to create chat"
          );
        }

        const conversation =
          data.conversation;

        if (!conversation?._id) {
          throw new Error(
            "Conversation was not created"
          );
        }

        setConversations(
          (oldConversations) => {

            const exists =
              oldConversations.some(
                (item) =>
                  String(item._id) ===
                  String(
                    conversation._id
                  )
              );

            if (exists) {
              return oldConversations;
            }

            return [
              conversation,
              ...oldConversations,
            ];
          }
        );

        setSelectedChat(
          conversation
        );

        setMessages([]);
        setShowEmojiPicker(false);
        setSelectedFile(null);
        setPreviewImage(null);
        setShowChatMenu(false);
        setSelectedMessageId(null);

      } catch (error) {

        console.error(
          "OPEN CHAT ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to open chat"
        );
      }
    };


  // ==========================================
  // SELECT CHAT
  // ==========================================

  const selectChat =
    (conversation) => {

      if (!conversation?._id) {
        return;
      }

      setSelectedChat(
        conversation
      );

      setShowEmojiPicker(false);
      setSelectedFile(null);
      setPreviewImage(null);
      setShowChatMenu(false);
      setSelectedMessageId(null);
      setEditingMessageId(null);
      setEditingText("");
    };


  // ==========================================
  // GO BACK
  // ==========================================

  const goBack =
    () => {

      setSelectedChat(null);
      setMessages([]);
      setSelectedMessageId(null);
      setShowChatMenu(false);
      setShowEmojiPicker(false);
    };


  // ==========================================
  // FILE SELECT
  // ==========================================

  const handleFileChange =
    (event) => {

      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      if (
        file.size >
        10 * 1024 * 1024
      ) {

        alert(
          "File size must be less than 10 MB"
        );

        event.target.value =
          "";

        return;
      }

      setSelectedFile(
        file
      );

      event.target.value =
        "";
    };


  const removeSelectedFile =
    () => {

      setSelectedFile(null);
    };


  // ==========================================
  // ADD EMOJI
  // ==========================================

  const addEmoji =
    (emoji) => {

      setText(
        (currentText) =>
          currentText + emoji
      );

      setShowEmojiPicker(false);
    };


  // ==========================================
  // SEND MESSAGE
  // ==========================================

  const sendMessage =
    async (event) => {

      event?.preventDefault();

      if (
        !selectedChat?._id ||
        sending
      ) {
        return;
      }

      const cleanText =
        text.trim();

      if (
        !cleanText &&
        !selectedFile
      ) {
        return;
      }

      if (
        otherUser?._id &&
        isUserBlocked(
          otherUser._id
        )
      ) {

        alert(
          "Unblock this user to send a message."
        );

        return;
      }

      try {

        setSending(true);

        const formData =
          new FormData();

        formData.append(
          "text",
          cleanText
        );

        if (selectedFile) {

          formData.append(
            "file",
            selectedFile
          );
        }

        const response =
          await fetch(
            `${API}/chats/${selectedChat._id}/messages`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },

              body: formData,
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          throw new Error(
            data.message ||
            "Failed to send message"
          );
        }

        setMessages(
          (oldMessages) => [
            ...oldMessages,
            data,
          ]
        );

        setText("");
        setSelectedFile(null);
        setShowEmojiPicker(false);

        await loadConversations();

      } catch (error) {

        console.error(
          "SEND MESSAGE ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to send message"
        );

      } finally {

        setSending(false);
      }
    };


  // ==========================================
  // DELETE MESSAGE
  // ==========================================

  const deleteMessage =
    async (messageId) => {

      if (
        !selectedChat?._id ||
        !messageId ||
        deletingMessageId
      ) {
        return;
      }

      const confirmDelete =
        window.confirm(
          "Are you sure you want to delete this message?"
        );

      if (!confirmDelete) {
        return;
      }

      try {

        setDeletingMessageId(
          messageId
        );

        const response =
          await fetch(
            `${API}/chats/${selectedChat._id}/messages/${messageId}`,
            {
              method: "DELETE",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to delete message"
          );
        }

        setMessages(
          (oldMessages) =>
            oldMessages.filter(
              (message) =>
                String(message._id) !==
                String(messageId)
            )
        );

        setSelectedMessageId(null);

        await loadConversations();

      } catch (error) {

        console.error(
          "DELETE MESSAGE ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to delete message"
        );

      } finally {

        setDeletingMessageId(null);
      }
    };


  // ==========================================
  // START EDIT MESSAGE
  // ==========================================

  const startEditMessage =
    (message) => {

      if (
        message.messageType !==
        "text"
      ) {
        alert(
          "Only text messages can be edited."
        );

        return;
      }

      setEditingMessageId(
        message._id
      );

      setEditingText(
        message.text || ""
      );

      setSelectedMessageId(
        message._id
      );
    };


  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const cancelEditMessage =
    () => {

      setEditingMessageId(null);

      setEditingText("");

      setSelectedMessageId(null);
    };


  // ==========================================
  // SAVE EDITED MESSAGE
  // ==========================================

  const saveEditedMessage =
    async (messageId) => {

      const cleanText =
        editingText.trim();

      if (!cleanText) {

        alert(
          "Message cannot be empty"
        );

        return;
      }

      try {

        setSavingEdit(true);

        const response =
          await fetch(
            `${API}/chats/${selectedChat._id}/messages/${messageId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization:
                  `Bearer ${token}`,
              },

              body:
                JSON.stringify({
                  text:
                    cleanText,
                }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to edit message"
          );
        }

        setMessages(
          (oldMessages) =>
            oldMessages.map(
              (message) =>
                String(message._id) ===
                String(messageId)
                  ? {
                      ...message,
                      ...data,
                    }
                  : message
            )
        );

        setEditingMessageId(null);

        setEditingText("");

        setSelectedMessageId(null);

        await loadConversations();

      } catch (error) {

        console.error(
          "EDIT MESSAGE ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to edit message"
        );

      } finally {

        setSavingEdit(false);
      }
    };


  // ==========================================
  // DELETE CHAT
  // ==========================================

  const deleteChat =
    async () => {

      if (
        !selectedChat?._id ||
        deletingChat
      ) {
        return;
      }

      const confirmDelete =
        window.confirm(
          "Delete this entire chat? This action cannot be undone."
        );

      if (!confirmDelete) {
        return;
      }

      try {

        setDeletingChat(true);

        const response =
          await fetch(
            `${API}/chats/${selectedChat._id}`,
            {
              method: "DELETE",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to delete chat"
          );
        }

        setConversations(
          (oldConversations) =>
            oldConversations.filter(
              (conversation) =>
                String(
                  conversation._id
                ) !==
                String(
                  selectedChat._id
                )
            )
        );

        setSelectedChat(null);
        setMessages([]);
        setSelectedMessageId(null);
        setShowChatMenu(false);

      } catch (error) {

        console.error(
          "DELETE CHAT ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to delete chat"
        );

      } finally {

        setDeletingChat(false);
      }
    };


  // ==========================================
  // BLOCK USER
  // ==========================================

  const blockUser =
    async () => {

      if (
        !otherUser?._id ||
        blockLoading
      ) {
        return;
      }

      const confirmBlock =
        window.confirm(
          `Block ${otherUser.name}? You will not be able to send messages until you unblock them.`
        );

      if (!confirmBlock) {
        return;
      }

      try {

        setBlockLoading(true);

        const response =
          await fetch(
            `${API}/chats/${otherUser._id}/block`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to block user"
          );
        }

        setBlockedUsers(
          (oldUsers) => {

            const exists =
              oldUsers.some(
                (id) =>
                  String(id) ===
                  String(
                    otherUser._id
                  )
              );

            if (exists) {
              return oldUsers;
            }

            return [
              ...oldUsers,
              otherUser._id,
            ];
          }
        );

        setShowChatMenu(false);

      } catch (error) {

        console.error(
          "BLOCK USER ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to block user"
        );

      } finally {

        setBlockLoading(false);
      }
    };


  // ==========================================
  // UNBLOCK USER
  // ==========================================

  const unblockUser =
    async () => {

      if (
        !otherUser?._id ||
        blockLoading
      ) {
        return;
      }

      try {

        setBlockLoading(true);

        const response =
          await fetch(
            `${API}/chats/${otherUser._id}/unblock`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
            "Failed to unblock user"
          );
        }

        setBlockedUsers(
          (oldUsers) =>
            oldUsers.filter(
              (id) =>
                String(id) !==
                String(
                  otherUser._id
                )
            )
        );

        setShowChatMenu(false);

      } catch (error) {

        console.error(
          "UNBLOCK USER ERROR:",
          error
        );

        alert(
          error.message ||
          "Failed to unblock user"
        );

      } finally {

        setBlockLoading(false);
      }
    };


  // ==========================================
  // HEADER EDIT
  // ==========================================

  const handleHeaderEdit =
    () => {

      const selectedMessage =
        messages.find(
          (message) =>
            String(message._id) ===
            String(selectedMessageId)
        );

      if (!selectedMessage) {

        alert(
          "Please select one of your messages first."
        );

        return;
      }

      const senderId =
        typeof selectedMessage.sender ===
        "object"
          ? selectedMessage.sender?._id
          : selectedMessage.sender;

      if (
        String(senderId) !==
        String(currentUser?._id)
      ) {

        alert(
          "You can edit only your own messages."
        );

        return;
      }

      startEditMessage(
        selectedMessage
      );

      setShowChatMenu(false);
    };


  // ==========================================
  // HEADER DELETE
  // ==========================================

  const handleHeaderDelete =
    () => {

      const selectedMessage =
        messages.find(
          (message) =>
            String(message._id) ===
            String(selectedMessageId)
        );

      if (!selectedMessage) {

        alert(
          "Please select one of your messages first."
        );

        return;
      }

      const senderId =
        typeof selectedMessage.sender ===
        "object"
          ? selectedMessage.sender?._id
          : selectedMessage.sender;

      if (
        String(senderId) !==
        String(currentUser?._id)
      ) {

        alert(
          "You can delete only your own messages."
        );

        return;
      }

      setShowChatMenu(false);

      deleteMessage(
        selectedMessage._id
      );
    };


  // ==========================================
  // RENDER AVATAR
  // ==========================================

  const renderAvatar =
    (user) => {

      if (!user) {
        return null;
      }

      if (
        user.profilePicture
      ) {

        return (
          <img
            src={
              user.profilePicture
            }
            alt=""
          />
        );
      }

      return (
        user.name
          ?.charAt(0)
          ?.toUpperCase()
      );
    };


  // ==========================================
  // CONVERSATION USER IDS
  // ==========================================

  const conversationUserIds =
    new Set(
      conversations
        .map(
          (conversation) =>
            getOtherUser(
              conversation
            )?._id
        )
        .filter(Boolean)
        .map(String)
    );


  // ==========================================
  // FOLLOWING USERS WITHOUT CHAT
  // ==========================================

  const newFollowingUsers =
    followingUsers.filter(
      (user) =>
        user?._id &&
        !conversationUserIds.has(
          String(user._id)
        )
    );


  return (

    <div className="chat-page">


      {/* ======================================
          LEFT CHAT SIDEBAR
      ====================================== */}

      <div className="chat-sidebar">

        <div className="chat-sidebar-header">

          <button
            type="button"
            className="chat-back-button"
            onClick={() =>
              setPage("home")
            }
          >
            <FaArrowLeft />
          </button>

          <h2>
            Messages
          </h2>

        </div>


        <div className="conversation-list">


          {loadingChats && (

            <p className="chat-empty">
              Loading chats...
            </p>

          )}


          {/* EXISTING CONVERSATIONS */}

          {!loadingChats &&
            conversations.map(
              (conversation) => {

                const user =
                  getOtherUser(
                    conversation
                  );

                if (!user) {
                  return null;
                }

                return (

                  <button
                    type="button"
                    key={
                      conversation._id
                    }
                    className={
                      selectedChat?._id ===
                      conversation._id
                        ? "conversation-item active"
                        : "conversation-item"
                    }
                    onClick={() =>
                      selectChat(
                        conversation
                      )
                    }
                  >

                    <div
                      className="chat-avatar"
                      onClick={
                        (event) => {

                          event.stopPropagation();

                          if (
                            user._id &&
                            openProfile
                          ) {

                            openProfile(
                              user._id
                            );
                          }
                        }
                      }
                    >

                      {renderAvatar(
                        user
                      )}

                    </div>


                    <div className="conversation-info">

                      <strong>
                        {user.name}
                      </strong>

                      <span>
                        @{user.username}
                      </span>

                      <p>
                        {conversation.lastMessage ||
                          "Start chatting"}
                      </p>

                    </div>

                  </button>
                );
              }
            )
          }


          {/* FOLLOWING USERS */}

          {!loadingChats &&
            newFollowingUsers.length > 0 && (

              <>

                <div className="following-chat-title">
                  Following
                </div>


                {newFollowingUsers.map(
                  (user) => (

                    <button
                      type="button"
                      key={user._id}
                      className="conversation-item"
                      onClick={() =>
                        openChatWithUser(
                          user
                        )
                      }
                    >

                      <div
                        className="chat-avatar"
                        onClick={
                          (event) => {

                            event.stopPropagation();

                            if (
                              user._id &&
                              openProfile
                            ) {

                              openProfile(
                                user._id
                              );
                            }
                          }
                        }
                      >

                        {renderAvatar(
                          user
                        )}

                      </div>


                      <div className="conversation-info">

                        <strong>
                          {user.name}
                        </strong>

                        <span>
                          @{user.username}
                        </span>

                        <p>
                          Start chatting
                        </p>

                      </div>

                    </button>
                  )
                )}

              </>

            )
          }


          {!loadingChats &&
            conversations.length === 0 &&
            newFollowingUsers.length === 0 && (

              <p className="chat-empty">
                Follow users to start chatting.
              </p>

            )}

        </div>

      </div>


      {/* ======================================
          MAIN CHAT
      ====================================== */}

      <div className="chat-main">


        {!selectedChat ? (

          <div className="chat-welcome">

            <FaComments />

            <h2>
              Your Messages
            </h2>

            <p>
              Select a conversation to
              start chatting.
            </p>

          </div>

        ) : (

          <>


            {/* ==================================
                CHAT HEADER
            ================================== */}

            <div className="chat-header">

              <button
                type="button"
                className="mobile-chat-back"
                onClick={goBack}
              >
                <FaArrowLeft />
              </button>


              <div
                className="chat-header-user"
                onClick={() => {

                  if (
                    otherUser?._id &&
                    openProfile
                  ) {

                    openProfile(
                      otherUser._id
                    );
                  }
                }}
              >

                <div className="chat-avatar">

                  {renderAvatar(
                    otherUser
                  )}

                </div>


                <div>

                  <strong>
                    {otherUser?.name}
                  </strong>

                  <span>
                    @{otherUser?.username}
                  </span>

                </div>

              </div>


              {/* SINGLE HEADER MENU */}

              <div className="chat-menu-wrapper">

                <button
                  type="button"
                  className="chat-menu-button"
                  onClick={() =>
                    setShowChatMenu(
                      (current) =>
                        !current
                    )
                  }
                  title="Chat options"
                >
                  <FaEllipsisV />
                </button>


                {showChatMenu && (

                  <div className="chat-dropdown-menu">


                    <button
                      type="button"
                      onClick={handleHeaderEdit}
                    >

                      <FaEdit />
                      Edit message

                    </button>


                    <button
                      type="button"
                      onClick={handleHeaderDelete}
                      disabled={
                        deletingMessageId !== null
                      }
                    >

                      <FaTrash />

                      {deletingMessageId
                        ? "Deleting..."
                        : "Delete message"}

                    </button>


                    {selectedUserIsBlocked ? (

                      <button
                        type="button"
                        onClick={unblockUser}
                        disabled={blockLoading}
                      >

                        <FaUnlock />

                        {blockLoading
                          ? "Please wait..."
                          : "Unblock user"}

                      </button>

                    ) : (

                      <button
                        type="button"
                        onClick={blockUser}
                        disabled={blockLoading}
                      >

                        <FaBan />

                        {blockLoading
                          ? "Please wait..."
                          : "Block user"}

                      </button>

                    )}


                    <button
                      type="button"
                      className="delete-chat-option"
                      onClick={deleteChat}
                      disabled={deletingChat}
                    >

                      <FaTrash />

                      {deletingChat
                        ? "Deleting..."
                        : "Delete chat"}

                    </button>

                  </div>

                )}

              </div>

            </div>


            {/* ==================================
                MESSAGES
            ================================== */}

            <div className="messages-area">

              {loadingMessages ? (

                <p className="chat-empty">
                  Loading messages...
                </p>

              ) : messages.length === 0 ? (

                <p className="chat-empty">
                  No messages yet.
                  Say hello 👋
                </p>

              ) : (

                messages.map(
                  (message) => {

                    const senderId =
                      typeof message.sender ===
                      "object"
                        ? message.sender?._id
                        : message.sender;

                    const isMine =
                      String(senderId) ===
                      String(
                        currentUser?._id
                      );

                    const attachment =
                      message.attachment;

                    const isImage =
                      message.messageType ===
                      "image";

                    const isDocument =
                      message.messageType ===
                      "document";

                    const isEditing =
                      String(
                        editingMessageId
                      ) ===
                      String(
                        message._id
                      );

                    const isSelected =
                      String(
                        selectedMessageId
                      ) ===
                      String(
                        message._id
                      );


                    return (

                      <div
                        key={message._id}
                        className={
                          isMine
                            ? `message mine ${
                                isSelected
                                  ? "selected-message"
                                  : ""
                              }`
                            : "message"
                        }
                        onClick={() => {

                          if (
                            isMine &&
                            !isEditing
                          ) {

                            setSelectedMessageId(
                              isSelected
                                ? null
                                : message._id
                            );
                          }
                        }}
                      >


                        {/* EDIT MODE */}

                        {isEditing ? (

                          <div
                            className="message-edit-box"
                            onClick={
                              (event) =>
                                event.stopPropagation()
                            }
                          >

                            <input
                              type="text"
                              value={editingText}
                              onChange={
                                (event) =>
                                  setEditingText(
                                    event.target.value
                                  )
                              }
                              autoFocus
                            />


                            <div className="message-edit-actions">

                              <button
                                type="button"
                                onClick={() =>
                                  saveEditedMessage(
                                    message._id
                                  )
                                }
                                disabled={savingEdit}
                              >

                                {savingEdit
                                  ? "Saving..."
                                  : "Save"}

                              </button>


                              <button
                                type="button"
                                onClick={
                                  cancelEditMessage
                                }
                                disabled={savingEdit}
                              >
                                Cancel
                              </button>

                            </div>

                          </div>

                        ) : (

                          <>


                            {/* TEXT */}

                            {message.text && (

                              <p className="message-text">
                                {message.text}
                              </p>

                            )}


                            {/* IMAGE */}

                            {isImage &&
                              attachment?.url && (

                                <img
                                  className="chat-message-image"
                                  src={
                                    attachment.url
                                  }
                                  alt={
                                    attachment.filename ||
                                    "Shared image"
                                  }
                                  onClick={
                                    (event) => {

                                      event.stopPropagation();

                                      setPreviewImage(
                                        attachment
                                      );
                                    }
                                  }
                                />

                              )
                            }


                            {/* DOCUMENT */}

                            {isDocument &&
                              attachment?.url && (

                                <a
                                  className="chat-document"
                                  href={
                                    attachment.url
                                  }
                                  download={
                                    attachment.filename ||
                                    "document"
                                  }
                                  onClick={
                                    (event) =>
                                      event.stopPropagation()
                                  }
                                >

                                  <FaFileAlt />

                                  <span>
                                    {attachment.filename ||
                                      "Document"}
                                  </span>

                                </a>

                              )
                            }


                            {/* TIME */}

                            <small className="message-time">

                              {message.createdAt
                                ? new Date(
                                    message.createdAt
                                  ).toLocaleTimeString(
                                    [],
                                    {
                                      hour:
                                        "2-digit",

                                      minute:
                                        "2-digit",
                                    }
                                  )
                                : ""}

                            </small>

                          </>

                        )}

                      </div>
                    );
                  }
                )

              )}

              <div
                ref={messagesEndRef}
              />

            </div>


            {/* ==================================
                SELECTED FILE PREVIEW
            ================================== */}

            {selectedFile && (

              <div className="selected-file-preview">

                {selectedFile.type.startsWith(
                  "image/"
                ) ? (

                  <>

                    <FaImage />

                    <span>
                      {selectedFile.name}
                    </span>

                  </>

                ) : (

                  <>

                    <FaFileAlt />

                    <span>
                      {selectedFile.name}
                    </span>

                  </>

                )}


                <button
                  type="button"
                  onClick={
                    removeSelectedFile
                  }
                >
                  <FaTimes />
                </button>

              </div>

            )}


            {/* ==================================
                EMOJI PICKER
            ================================== */}

            {showEmojiPicker && (

              <div className="emoji-picker">

                {EMOJIS.map(
                  (emoji) => (

                    <button
                      type="button"
                      key={emoji}
                      onClick={() =>
                        addEmoji(
                          emoji
                        )
                      }
                    >
                      {emoji}
                    </button>

                  )
                )}

              </div>

            )}


            {/* ==================================
                MESSAGE INPUT
            ================================== */}

            <form
              className="chat-input-area"
              onSubmit={sendMessage}
            >

              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept="
                  image/*,
                  application/pdf,
                  .doc,
                  .docx,
                  .txt,
                  .xls,
                  .xlsx,
                  .ppt,
                  .pptx
                "
                onChange={handleFileChange}
              />


              <button
                type="button"
                className="chat-input-button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
                title="Attach image or document"
              >
                <FaPaperclip />
              </button>


              <button
                type="button"
                className="chat-input-button"
                onClick={() =>
                  setShowEmojiPicker(
                    (current) =>
                      !current
                  )
                }
                title="Add emoji"
              >
                <FaSmile />
              </button>


              <input
                type="text"
                value={text}
                onChange={
                  (event) =>
                    setText(
                      event.target.value
                    )
                }
                placeholder={
                  selectedUserIsBlocked
                    ? "Unblock user to send messages"
                    : "Type a message..."
                }
                disabled={
                  sending ||
                  selectedUserIsBlocked
                }
              />


              <button
                type="submit"
                className="chat-send-button"
                disabled={
                  sending ||
                  selectedUserIsBlocked ||
                  (
                    !text.trim() &&
                    !selectedFile
                  )
                }
              >

                {sending
                  ? "Sending..."
                  : <FaPaperPlane />
                }

              </button>

            </form>

          </>

        )}

      </div>


      {/* ======================================
          IMAGE FULL SCREEN PREVIEW
      ====================================== */}

      {previewImage?.url && (

        <div
          className="chat-image-modal"
          onClick={() =>
            setPreviewImage(null)
          }
        >

          <div
            className="chat-image-modal-content"
            onClick={
              (event) =>
                event.stopPropagation()
            }
          >

            <button
              type="button"
              className="chat-image-close"
              onClick={() =>
                setPreviewImage(null)
              }
            >
              <FaTimes />
            </button>


            <img
              src={
                previewImage.url
              }
              alt={
                previewImage.filename ||
                "Full image"
              }
            />

          </div>

        </div>

      )}

    </div>
  );
}


export default Chat;