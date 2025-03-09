CREATE TABLE Posts (
    id INTEGER PRIMARY KEY,
    authorId INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    attachments TEXT,
    privacy TEXT NOT NULL DEFAULT 'Public' CHECK (privacy IN ('Public', 'Semi Private', 'Private', 'Unlisted')),
    groupId INTEGER,
    FOREIGN KEY (authorId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (groupId) REFERENCES Groups (id) ON DELETE CASCADE
);