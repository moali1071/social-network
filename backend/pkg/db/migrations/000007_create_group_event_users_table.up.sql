CREATE TABLE GroupEventUsers (
    id INTEGER PRIMARY KEY,
    userId INTEGER NOT NULL,
    groupEventId INTEGER NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('Going', 'Not Going')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (groupEventId) REFERENCES GroupEvents (id) ON DELETE CASCADE
);