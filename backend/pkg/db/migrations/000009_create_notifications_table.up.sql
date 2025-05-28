CREATE TABLE Notifications (
    id INTEGER PRIMARY KEY,
    receiverId INTEGER NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    type TEXT NOT NULL,
    chatId INTEGER,
    followsId INTEGER,
    postId INTEGER,
    commentId INTEGER,
    groupEventId INTEGER,
    groupRequestId INTEGER,
    groupEventUserId INTEGER,
    reactionId INTEGER,
    isRead BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (receiverId) REFERENCES Users (id) ON DELETE CASCADE
    FOREIGN KEY (chatId) REFERENCES Chats (id) ON DELETE CASCADE,
    FOREIGN KEY (followsId) REFERENCES Follows (id) ON DELETE CASCADE,
    FOREIGN KEY (postId) REFERENCES Posts (id) ON DELETE CASCADE,
    FOREIGN KEY (commentId) REFERENCES Comments (id) ON DELETE CASCADE,
    FOREIGN KEY (groupEventId) REFERENCES GroupEvents (id) ON DELETE CASCADE,
    FOREIGN KEY (groupRequestId) REFERENCES GroupRequests (id) ON DELETE CASCADE,
    FOREIGN KEY (reactionId) REFERENCES Reactions (id) ON DELETE CASCADE
    FOREIGN KEY (groupEventUserId) REFERENCES GroupEventUsers (id) ON DELETE CASCADE
);