CREATE TABLE GroupEventUsers (
    id INTEGER PRIMARY KEY,
    userId INTEGER NOT NULL,
    groupEventId INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Accepted', 'Rejected')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (groupEventId) REFERENCES GroupEvents (id) ON DELETE CASCADE
);