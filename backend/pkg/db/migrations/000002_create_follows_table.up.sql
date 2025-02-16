CREATE TABLE Follows (
    id INTEGER PRIMARY KEY,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    followerId INTEGER NOT NULL,
    followingId INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Accepted', 'Rejected')),
    FOREIGN KEY (followerId) REFERENCES Users (id) ON DELETE CASCADE,
    FOREIGN KEY (followingId) REFERENCES Users (id) ON DELETE CASCADE
);