CREATE TABLE Users (
    id INTEGER PRIMARY KEY,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    gender TEXT NOT NULL,
    dateOfBirth TEXT NOT NULL,
    nickname TEXT UNIQUE,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    profilePicture TEXT,
    bio TEXT,
    CONSTRAINT email_unique UNIQUE (email),
    CONSTRAINT nickname_unique UNIQUE (nickname)
);