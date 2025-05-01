CREATE TABLE GroupRequests(
    id INTEGER PRIMARY KEY,
    senderId INTEGER NOT NULL,
    receiverId INTEGER NOT NULL,
    groupId INTEGER NOT NULL,
    type TEXT NOT NULL DEFAULT 'Invite' CHECK(type IN ('Invite', 'Request')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Accepted', 'Rejected')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (senderId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (receiverId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (groupId) REFERENCES Groups (id) ON DELETE CASCADE
    UNIQUE(receiverId, groupId)
);