CREATE TABLE Users (
    id INTEGER PRIMARY KEY,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    gender TEXT NOT NULL,
    dateOfBirth DATE NOT NULL,
    nickname TEXT UNIQUE,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    profilePicture TEXT,
    isPublic TEXT NOT NULL DEFAULT 'true' CHECK(isPublic IN ('true', 'false')),
    bio TEXT,
    CONSTRAINT email_unique UNIQUE (email),
    CONSTRAINT nickname_unique UNIQUE (nickname)
);