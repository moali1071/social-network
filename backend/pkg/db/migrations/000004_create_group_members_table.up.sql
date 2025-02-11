-- Junction table for users and groups
-- A user can be a member of multiple groups
-- A group can have multiple members

CREATE TABLE GroupMembers (
    userId INTEGER NOT NULL,
    groupId INTEGER NOT NULL,
    joinedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (userId, groupId),
    FOREIGN KEY (userId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (groupId) REFERENCES Groups (id) ON DELETE CASCADE
);