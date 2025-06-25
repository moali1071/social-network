package sqlite

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"
	Types "social-network/pkg/types"
	"social-network/pkg/utils"
	"sync"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/sqlite3"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

var instance *Types.Database
var once sync.Once

// Init initializes the database connection
func Init() {
	once.Do(func() {
		dbFile := "./social-network.db"
		_, err := os.Stat(dbFile)
		dbExists := !os.IsNotExist(err)

		conn, err := sql.Open("sqlite3", dbFile)
		if err != nil {
			utils.LogFatal("DB", "Error opening the database: %s", err)
			return
		}

		if err := conn.Ping(); err != nil {
			utils.LogFatal("DB", "Error connecting to the database: %s", err)
			return
		}

		if !dbExists {
			utils.LogInfo("DB", "Database file does not exist. Creating a new file and seeding database...")
		}

		utils.LogInfo("DB", "Connected to the database")

		instance = &Types.Database{
			Conn: conn,
		}

		m, err := migrate.New(
			"file://pkg/db/migrations", // Ensure this matches your migration directory
			"sqlite3://"+dbFile,
		)
		if err != nil {
			utils.LogFatal("DB", "Failed to initialize migrations: %s", err)
		}

		// Get the current applied migration version
		version, dirty, err := m.Version()
		if err != nil {
			if err == migrate.ErrNilVersion {
				utils.LogInfo("DB", "No migrations applied yet.")
			} else {
				utils.LogFatal("DB", "Failed to fetch migration version: %s", err)
			}
		} else {
			migrationName := getMigrationName(version)
			utils.LogInfo("DB", "Current migration version: %d", version)
			utils.LogInfo("DB", "Last migration file: %s", migrationName)
			if dirty {
				utils.LogInfo("DB", "Migration state is dirty! Consider fixing it.")
			}
		}

		// Apply migrations
		err = m.Up()
		if err != nil {
			if err == migrate.ErrNoChange {
				utils.LogInfo("DB", "No new migrations to apply.")
			} else {
				utils.LogFatal("DB", "Migration failed: %s", err)
			}
		} else {
			utils.LogInfo("DB", "Migrations applied successfully!")
		}

		// Seed the database if it was just created
		if !dbExists {
			seedDB()
		}
	})
}

// seedDB seeds the newly created database file with initial data if it does not exist
func seedDB() {
	initialData := []string{
		`INSERT INTO Users (id,firstName,lastName,gender,dateOfBirth,nickname,email,password,profilePicture,bio) VALUES
 (1,'test', 'test', 'Male', '2005-01-01', 'test','test@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa','https://images.rawpixel.com/image_800/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHUyMzMxNjM2LWltYWdlLWt3dnk3dzV3LmpwZw.jpg','Test bio'),
 (2, 'Zahid', 'Allaulddin', 'Male', '1999-07-28','zahidala','zahidalaaudin@gmail.com','$2a$10$eWLZgEL6/qgDjNA6AEI0tOBlwOyYNjetKUlYyufRB/uBLybll6afC','https://xdaforums.com/data/avatars/s/4837/4837581.jpg?1600603599','Zahid bio'),
 (3, 'John', 'Doe', 'Male', '1990-01-01', 'johndoe','john.doe@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'John bio'),
 (4, 'Jane', 'Doe', 'Female', '1992-02-02', 'janedoe','jane.doe@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Jane bio'),
 (5, 'Alice', 'Smith', 'Female', '1985-03-03', 'alicesmith','alice.smith@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Alice bio'),
 (6, 'Bob', 'Johnson', 'Male', '1988-04-04', 'bobjohnson','bob.johnson@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Bob bio'),
 (7, 'Charlie', 'Brown', 'Male', '1995-05-05', 'charliebrown','charlie.brown@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Charlie bio'),
 (8, 'David', 'Wilson', 'Male', '1980-06-06', 'davidwilson','david.wilson@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'David bio'),
 (9, 'Eve', 'Davis', 'Female', '1993-07-07', 'evedavis','eve.davis@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Eve bio'),
 (10, 'Frank', 'Miller', 'Male', '1982-08-08', 'frankmiller','frank.miller@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Frank bio'),
 (11, 'Grace', 'Garcia', 'Female', '1991-09-09', 'gracegarcia','grace.garcia@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Grace bio'),
 (12, 'Hank', 'Martinez', 'Male', '1987-10-10', 'hankmartinez','hank.martinez@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Hank bio'),
 (13, 'Ivy', 'Rodriguez', 'Female', '1994-11-11', 'ivyrodriguez','ivy.rodriguez@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Ivy bio'),
 (14, 'Jack', 'Lewis', 'Male', '1983-12-12', 'jacklewis','jack.lewis@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Jack bio'),
 (15, 'Karen', 'Walker', 'Female', '1989-01-13', 'karenwalker','karen.walker@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Karen bio'),
 (16, 'Leo', 'Hall', 'Male', '1996-02-14', 'leohall','leo.hall@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Leo bio'),
 (17, 'Mia', 'Allen', 'Female', '1984-03-15', 'miaallen','mia.allen@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Mia bio'),
 (18, 'Nick', 'Young', 'Male', '1997-04-16', 'nickyoung','nick.young@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Nick bio'),
 (19, 'Olivia', 'King', 'Female', '1986-05-17', 'oliviaking','olivia.king@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Olivia bio'),
 (20, 'Paul', 'Scott', 'Male', '1998-06-18', 'paulscott','paul.scott@gmail.com','$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa',NULL,'Paul bio'),
 (21, 'Quinn', 'Harris', 'Male', '1990-07-19', 'quinnharris', 'quinn.harris@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Quinn bio'),
 (22, 'Rachel', 'Green', 'Female', '1985-08-20', 'rachelgreen', 'rachel.green@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Rachel bio'),
 (23, 'Sam', 'Baker', 'Male', '1993-09-21', 'sambaker', 'sam.baker@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Sam bio'),
 (24, 'Tina', 'Evans', 'Female', '1982-10-22', 'tinaevans', 'tina.evans@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Tina bio'),
 (25, 'Umar', 'Foster', 'Male', '1994-11-23', 'umarfoster', 'umar.foster@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Umar bio'),
 (26, 'Victoria', 'Hill', 'Female', '1987-12-24', 'victoriahill', 'victoria.hill@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Victoria bio'),
 (27, 'William', 'Adams', 'Male', '1981-01-25', 'williamadams', 'william.adams@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'William bio'),
 (28, 'Xena', 'Parker', 'Female', '1992-02-26', 'xenaparker', 'xena.parker@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Xena bio'),
 (29, 'Yusuf', 'Carter', 'Male', '1989-03-27', 'yusufcarter', 'yusuf.carter@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Yusuf bio'),
 (30, 'Zara', 'Nelson', 'Female', '1995-04-28', 'zaranelson', 'zara.nelson@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Zara bio'),
 (31, 'Aaron', 'White', 'Male', '1991-05-29', 'aaronwhite', 'aaron.white@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Aaron bio'),
 (32, 'Bella', 'Moore', 'Female', '1986-06-30', 'bellamoore', 'bella.moore@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Bella bio'),
 (33, 'Caleb', 'Wright', 'Male', '1997-07-31', 'calebwright', 'caleb.wright@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Caleb bio'),
 (34, 'Diana', 'Mitchell', 'Female', '1983-08-01', 'dianamitchell', 'diana.mitchell@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Diana bio'),
 (35, 'Ethan', 'Perez', 'Male', '1998-09-02', 'ethanperez', 'ethan.perez@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Ethan bio'),
 (36, 'Fiona', 'Roberts', 'Female', '1984-10-03', 'fionaroberts', 'fiona.roberts@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Fiona bio'),
 (37, 'George', 'Clark', 'Male', '1996-11-04', 'georgeclark', 'george.clark@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'George bio'),
 (38, 'Holly', 'Edwards', 'Female', '1980-12-05', 'hollyedwards', 'holly.edwards@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Holly bio'),
 (39, 'Isaac', 'Stewart', 'Male', '1992-01-06', 'isaacstewart', 'isaac.stewart@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Isaac bio'),
 (40, 'Jasmine', 'Morris', 'Female', '1985-02-07', 'jasminemorris', 'jasmine.morris@gmail.com', '$2a$10$M9APgO1pJZgsfMdj9SmZEORF94WYnS5RkXrIaVA7ZG6bXgzSB5lEa', NULL, 'Jasmine bio')`,

		`INSERT INTO Follows (followerId, followingId, status) VALUES
 (1, 2, 'Accepted'),
 (1, 3, 'Accepted'),
 (1, 4, 'Accepted'),
 (1, 5, 'Accepted'),
 (1, 6, 'Accepted'),
 (1, 7, 'Accepted'),
 (1, 8, 'Accepted'),
 (1, 9, 'Accepted'),
 (1, 10, 'Accepted'),
 (1, 11, 'Accepted'),
 (1, 12, 'Accepted'),
 (1, 13, 'Accepted'),
 (1, 14, 'Accepted'),
 (1, 15, 'Accepted'),
 (1, 16, 'Accepted'),
 (1, 17, 'Accepted'),
 (1, 18, 'Accepted'),
 (1, 19, 'Accepted'),
 (1, 20, 'Accepted'),
 (1, 21, 'Accepted'),
 (1, 22, 'Accepted'),
 (1, 23, 'Accepted'),
 (1, 24, 'Accepted'),
 (1, 25, 'Accepted'),
 (1, 26, 'Accepted'),
 (1, 27, 'Accepted'),
 (1, 28, 'Accepted'),
 (1, 29, 'Accepted'),
 (1, 30, 'Accepted'),
 (1, 31, 'Accepted'),
 (1, 32, 'Accepted'),
 (1, 33, 'Accepted'),
 (1, 34, 'Accepted'),
 (1, 35, 'Accepted'),
 (1, 36, 'Accepted'),
 (1, 37, 'Accepted'),
 (1, 38, 'Accepted'),
 (1, 39, 'Accepted'),
 (2, 1, 'Accepted'),
 (3, 2, 'Accepted'),
 (4, 2, 'Accepted'),
 (5, 2, 'Accepted'),
 (6, 2, 'Accepted'),
 (7, 2, 'Accepted'),
 (8, 2, 'Accepted'),
 (9, 2, 'Accepted'),
 (10, 2, 'Accepted'),
 (11, 2, 'Accepted'),
 (12, 2, 'Accepted'),
 (13, 2, 'Accepted'),
 (14, 2, 'Accepted'),
 (15, 2, 'Accepted'),
 (16, 2, 'Accepted'),
 (17, 2, 'Accepted'),
 (18, 2, 'Accepted'),
 (19, 2, 'Accepted'),
 (20, 2, 'Accepted'),
 (21, 2, 'Accepted'),
 (22, 2, 'Accepted'),
 (23, 2, 'Accepted'),
 (24, 2, 'Accepted'),
 (25, 2, 'Accepted'),
 (26, 2, 'Accepted'),
 (27, 2, 'Accepted'),
 (28, 2, 'Accepted'),
 (29, 2, 'Accepted'),
 (30, 2, 'Accepted'),
 (31, 2, 'Accepted'),
 (32, 2, 'Accepted'),
 (33, 2, 'Accepted'),
 (34, 2, 'Accepted'),
 (35, 2, 'Accepted'),
 (36, 2, 'Accepted'),
 (37, 2, 'Accepted'),
 (38, 2, 'Accepted'),
 (39, 2, 'Accepted')`,

		`INSERT INTO Groups (title, description, authorId) VALUES
('Hiking Enthusiasts', 'A group for people who love hiking and exploring nature.', 3),
('Bookworms United', 'Join us for weekly book discussions and reviews.', 7),
('Tech Innovators', 'Discuss the latest in tech, gadgets, and software.', 12),
('Movie Buffs', 'For fans of all genres of film—share reviews and news.', 5),
('Gamers Guild', 'Find people to play multiplayer games and share tips.', 14),
('Fitness Freaks', 'Support and motivation for all things fitness and health.', 21),
('Music Lovers', 'Share your favorite songs, playlists, and artists.', 9),
('Art & Design Hub', 'Showcase your art and discuss design techniques.', 18),
('Coding Circle', 'Ask questions, share projects, and help others code.', 2),
('Travel Troupe', 'Stories, tips, and buddies for your next big trip.', 26),
('Language Learners', 'Practice and improve foreign languages together.', 11),
('Plant Parents', 'For people who love gardening and indoor plants.', 31),
('Photography Pros', 'A place to share photos and get feedback.', 6),
('Startup Starters', 'Talk startups, funding, and business ideas.', 17),
('Pet Lovers', 'Show off your pets and get care advice.', 22),
('Anime Addicts', 'Talk anime, manga, and attend virtual watch parties.', 10),
('Spiritual Seekers', 'Discuss mindfulness, meditation, and personal growth.', 35),
('Board Game Fanatics', 'Organize game nights and discuss strategy.', 19),
('Foodies Central', 'Share recipes, reviews, and food photos.', 28),
('Fashion Forward', 'Post your fits, trends, and style ideas.', 4),
('History Nerds', 'Explore the past through discussion and documentaries.', 33),
('Car Enthusiasts', 'Talk mods, races, and dream rides.', 8),
('Fantasy Writers', 'Collaborate and critique fantasy writing.', 20),
('Meme Machine', 'Post and create the best memes on the internet.', 36),
('Crypto Talk', 'Discuss the latest trends in cryptocurrency.', 13),
('Student Support', 'Ask for academic help and share study tips.', 30),
('Social Justice Now', 'Advocacy, education, and organized action.', 24),
('Remote Workers', 'Tips and tricks for work-from-home life.', 16),
('Science Geeks', 'Explore new discoveries and share thoughts.', 1),
('Parenting 101', 'Tips and support for parents of all kinds.', 41);
`,

		`INSERT INTO Posts (authorId, content, attachments, privacy, groupId) VALUES
(5, 'Check out this amazing view from my hike yesterday!', NULL, 'Public', NULL),
(12, 'Has anyone read the latest book club pick?', NULL, 'Public', 2),
(7, 'New tech drop today. Thoughts on the new processor?', NULL, 'Public', NULL),
(14, 'Top 5 movies you watched this year. Go!', NULL, 'Semi Private', NULL),
(21, 'My fitness routine this month has been consistent and energizing.', NULL, 'Public', 6),
(9, 'Listening to the new album by DreamScape. What are your thoughts?', NULL, 'Private', NULL),
(18, 'Trying out a new color scheme. Feedback is welcome.', NULL, 'Public', 8),
(2, 'Help needed: Why is my loop not breaking in Go?', NULL, 'Public', NULL),
(26, 'Who is interested in a trip to Petra next month?', NULL, 'Semi Private', 10),
(11, 'Struggling with Japanese verb forms. Any advice?', NULL, 'Public', NULL),
(31, 'My monstera just sprouted a new leaf. Love seeing progress.', NULL, 'Public', NULL),
(6, 'Tried night photography for the first time. Any tips?', NULL, 'Semi Private', 13),
(17, 'Launching our MVP next week. Feeling nervous and excited.', NULL, 'Private', NULL),
(22, 'Saw an adorable cat today in the alley. Made my morning.', NULL, 'Public', NULL),
(10, 'Chainsaw Man chapter dropped. What did you think?', NULL, 'Public', NULL),
(35, 'Morning meditation has made a real difference in my day.', NULL, 'Public', 17),
(19, 'Settlers of Catan strategy discussion. What are your best plays?', NULL, 'Semi Private', NULL),
(28, 'Made ramen from scratch. It turned out surprisingly good.', NULL, 'Public', NULL),
(4, 'Thinking of trying a new aesthetic this season. Any suggestions?', NULL, 'Public', NULL),
(33, 'Did you know Napoleon was once attacked by rabbits? Strange but true.', NULL, 'Public', NULL),
(8, 'New turbo kit installed. Engine sounds great.', NULL, 'Semi Private', 22),
(20, 'Feedback on my short story prologue would be appreciated.', NULL, 'Public', NULL),
(36, 'That moment when the bug disappears without explanation.', NULL, 'Public', NULL),
(13, 'Do you think Ethereum will rise again this quarter?', NULL, 'Private', 25),
(30, 'Finals week is here. Wishing everyone good luck.', NULL, 'Semi Private', NULL),
(24, 'There is a climate action event this weekend. Join if you can.', NULL, 'Public', NULL),
(16, 'Has anyone used Notion to organize team projects?', NULL, 'Semi Private', 28),
(1, 'Quantum physics is fascinating and full of surprises.', NULL, 'Public', NULL),
(41, 'My toddler took their first steps today. A big moment.', NULL, 'Private', NULL),
(3, 'Nature has a way of calming the mind. Spent the morning outdoors.', NULL, 'Public', NULL);
`,
		`INSERT INTO GroupMembers (userId, groupId) VALUES
(1, 3),
(2, 9),
(3, 1),
(4, 20),
(5, 1),
(6, 13),
(7, 2),
(8, 22),
(9, 7),
(10, 16),
(11, 11),
(12, 3),
(13, 25),
(14, 4),
(15, 6),
(16, 28),
(17, 14),
(18, 8),
(19, 18),
(20, 23),
(21, 6),
(22, 15),
(23, 10),
(24, 27),
(25, 5),
(26, 10),
(27, 29),
(28, 19),
(29, 12),
(30, 26),
(31, 12),
(32, 17),
(33, 21),
(34, 2),
(35, 17),
(36, 24),
(37, 5),
(38, 13),
(39, 7),
(40, 4),
(41, 30),
(6, 21),
(8, 1),
(10, 7),
(12, 2),
(17, 3),
(23, 6),
(30, 17),
(33, 20),
(41, 29),
(42, 29);
`,

		`INSERT INTO GroupEvents (groupId, title, description, startDate, endDate, authorId) VALUES
(1, 'Sunset Mountain Hike', 'Join us for a scenic sunset hike.', '2025-05-12 17:00:00', '2025-05-12 20:00:00', 1),
(2, 'Book Club: Crime Thrillers', 'Discuss gripping thriller novels.', '2025-04-30 18:00:00', '2025-04-30 20:00:00', 2),
(3, 'AI & Tech Innovations Panel', 'Explore the latest advancements in AI.', '2025-06-10 13:00:00', '2025-06-10 16:00:00', 3),
(4, 'Movie Night: Classic Sci-Fi', 'Watch and discuss legendary sci-fi films.', '2025-05-20 20:00:00', '2025-05-20 23:00:00', 4),
(5, 'Multiplayer Gaming Marathon', 'Compete in various multiplayer games.', '2025-05-05 15:00:00', '2025-05-05 19:00:00', 5),
(6, 'Beachside Fitness Challenge', 'High-intensity training at the beach.', '2025-05-02 07:30:00', '2025-05-02 09:30:00', 6),
(7, 'Open Mic Music Night', 'Sing, play instruments, and share music.', '2025-06-07 19:00:00', '2025-06-07 22:00:00', 7),
(8, 'Creative Digital Art Meetup', 'Share digital artwork and design tips.', '2025-06-22 14:00:00', '2025-06-22 17:00:00', 8),
(9, 'Hackathon Challenge', 'Compete in coding challenges and app building.', '2025-05-28 08:00:00', '2025-05-29 08:00:00', 9),
(10, 'Global Travel Meetup', 'Exchange travel stories and bucket lists.', '2025-06-15 11:00:00', '2025-06-15 14:00:00', 10);
`,

		`INSERT INTO GroupEventUsers (userId, groupEventId, status) VALUES
(2, 1, 'Going'), (5, 1, 'Going'), (8, 1, 'Not Going'), (11, 1, 'Going'),
(3, 2, 'Going'), (6, 2, 'Going'), (9, 2, 'Not Going'), (12, 2, 'Going'),
(7, 3, 'Not Going'), (10, 3, 'Going'), (13, 3, 'Going'), (15, 3, 'Going'),
(1, 4, 'Going'), (4, 4, 'Going'), (14, 4, 'Not Going'), (16, 4, 'Going'),
(17, 5, 'Going'), (19, 5, 'Going'), (21, 5, 'Not Going'), (23, 5, 'Going'),
(24, 6, 'Going'), (26, 6, 'Going'), (28, 6, 'Not Going'), (30, 6, 'Going'),
(32, 7, 'Going'), (34, 7, 'Going'), (36, 7, 'Not Going'), (38, 7, 'Going'),
(40, 8, 'Going'), (39, 8, 'Going'), (35, 8, 'Not Going'), (31, 8, 'Going'),
(29, 9, 'Going'), (27, 9, 'Going'), (25, 9, 'Not Going'), (22, 9, 'Going'),
(20, 10, 'Going'), (18, 10, 'Going'), (16, 10, 'Not Going'), (14, 10, 'Going');
`,

		`INSERT INTO GroupRequests (senderId, receiverId, groupId, type, status) VALUES
-- Invitations sent by group owners
(3, 18, 1, 'Invite', 'Pending'),
(7, 25, 2, 'Invite', 'Pending'),
(12, 9, 3, 'Invite', 'Pending'),
(5, 14, 4, 'Invite', 'Pending'),
(14, 21, 5, 'Invite', 'Pending'),

-- Invitations sent by group members
(1, 19, 1, 'Invite', 'Pending'),
(2, 29, 9, 'Invite', 'Pending'),
(6, 15, 13, 'Invite', 'Pending'),
(10, 31, 7, 'Invite', 'Pending'),
(17, 33, 3, 'Invite', 'Pending'),

-- Self-initiated join requests by outsiders
(40, 40, 4, 'Request', 'Pending'),
(37, 37, 5, 'Request', 'Pending'),
(22, 22, 6, 'Request', 'Pending'),
(35, 35, 7, 'Request', 'Pending'),
(30, 30, 8, 'Request', 'Pending'),

-- Accepted invitations turned into requests for the group owner to approve
(10, 20, 7, 'Invite', 'Accepted'),
(17, 30, 3, 'Invite', 'Accepted'),
(5, 35, 1, 'Invite', 'Accepted'),
(14, 33, 5, 'Invite', 'Accepted'),
(6, 22, 13, 'Invite', 'Accepted');
`,
		`INSERT INTO Chats (senderId, receiverId, groupId, message, attachments, isRead, createdAt, updatedAt) VALUES
(6, 34, NULL, 'Can you send me the file?', NULL, 1, '2025-02-22 03:12:54', '2025-02-22 03:12:54'),
(30, 25, NULL, 'Did you see the update?', NULL, 1, '2025-03-06 02:22:54', '2025-03-06 02:22:54'),
(40, 38, NULL, 'Dont forget the meeting tomorrow.', NULL, 1, '2025-04-16 17:54:54', '2025-04-16 17:54:54'),
(2, 22, NULL, 'Catch you later!', NULL, 1, '2025-04-11 17:05:54', '2025-04-11 17:05:54'),
(17, 0, 28, 'Im reviewing the last changes.', NULL, 1, '2025-03-31 15:58:54', '2025-03-31 15:58:54'),
(9, 1, NULL, 'We should sync up soon.', NULL, 0, '2025-04-04 05:41:54', '2025-04-04 05:41:54'),
(1, 14, NULL, 'Thanks a lot!', NULL, 0, '2025-03-09 02:22:54', '2025-03-09 02:22:54'),
(12, 1, NULL, 'Any feedback on the doc?', NULL, 1, '2025-03-20 06:25:54', '2025-03-20 06:25:54'),
(1, 19, NULL, 'All good on my end.', NULL, 1, '2025-02-29 14:05:54', '2025-02-29 14:05:54'),
(7, 35, NULL, 'Almost done here.', NULL, 0, '2025-03-22 04:28:54', '2025-03-22 04:28:54'),
(23, 4, NULL, 'Is it live yet?', NULL, 1, '2025-02-19 16:35:54', '2025-02-19 16:35:54'),
(11, 1, NULL, 'Let me know what you think.', NULL, 1, '2025-03-01 11:47:54', '2025-03-01 11:47:54'),
(1, 5, NULL, 'Congrats!', NULL, 1, '2025-03-10 03:36:54', '2025-03-10 03:36:54'),
(21, 0, 2, 'Dont forget the meeting tomorrow.', NULL, 1, '2025-02-21 21:12:54', '2025-02-21 21:12:54'),
(1, 27, NULL, 'Hey, hows it going?', NULL, 1, '2025-03-26 17:41:54', '2025-03-26 17:41:54'),
(34, 1, NULL, 'Need help with this issue.', NULL, 0, '2025-04-01 12:18:54', '2025-04-01 12:18:54'),
(13, 16, NULL, 'Can you send me the file?', NULL, 0, '2025-03-15 13:28:54', '2025-03-15 13:28:54'),
(38, 7, NULL, 'Let me know what you think.', NULL, 1, '2025-02-25 20:38:54', '2025-02-25 20:38:54'),
(18, 0, 8, 'Any feedback on the doc?', NULL, 0, '2025-03-05 00:58:54', '2025-03-05 00:58:54'),
(36, 32, NULL, 'Just finished the draft.', NULL, 1, '2025-02-27 06:04:54', '2025-02-27 06:04:54'),
(1, 40, NULL, 'Lets finalize it by tonight.', NULL, 0, '2025-03-07 04:54:54', '2025-03-07 04:54:54'),
(28, 1, NULL, 'Thanks a lot!', NULL, 0, '2025-03-28 01:55:54', '2025-03-28 01:55:54'),
(14, 0, 6, 'That sounds great!', NULL, 1, '2025-02-20 08:55:54', '2025-02-20 08:55:54'),
(4, 18, NULL, 'Did you see the update?', NULL, 1, '2025-03-12 10:44:54', '2025-03-12 10:44:54'),
(35, 0, 9, 'Ill check and get back to you.', NULL, 0, '2025-03-02 13:19:54', '2025-03-02 13:19:54'),
(16, 10, NULL, 'All good on my end.', NULL, 1, '2025-03-17 23:03:54', '2025-03-17 23:03:54'),
(10, 0, 17, 'Catch you later!', NULL, 0, '2025-04-09 11:11:54', '2025-04-09 11:11:54'),
(1, 26, NULL, 'Is it live yet?', NULL, 0, '2025-03-03 15:23:54', '2025-03-03 15:23:54'),
(24, 1, NULL, 'Hey, hows it going?', NULL, 1, '2025-02-23 22:36:54', '2025-02-23 22:36:54'),
(26, 1, NULL, 'Im reviewing the last changes.', NULL, 0, '2025-03-29 05:32:54', '2025-03-29 05:32:54'),
(1, 11, NULL, 'We should sync up soon.', NULL, 1, '2025-03-16 17:48:54', '2025-03-16 17:48:54'),
(37, 20, NULL, 'Need help with this issue.', NULL, 0, '2025-03-21 04:00:54', '2025-03-21 04:00:54'),
(19, 8, NULL, 'Let me know what you think.', NULL, 1, '2025-02-24 07:29:54', '2025-02-24 07:29:54'),
(5, 0, 12, 'Lets finalize it by tonight.', NULL, 0, '2025-04-05 06:27:54', '2025-04-05 06:27:54'),
(1, 30, NULL, 'Congrats!', NULL, 1, '2025-02-28 14:35:54', '2025-02-28 14:35:54'),
(3, 1, NULL, 'Any feedback on the doc?', NULL, 1, '2025-03-08 12:12:54', '2025-03-08 12:12:54'),
(31, 36, NULL, 'Ill check and get back to you.', NULL, 0, '2025-03-24 19:58:54', '2025-03-24 19:58:54'),
(22, 1, NULL, 'Can you send me the file?', NULL, 1, '2025-02-26 03:45:54', '2025-02-26 03:45:54'),
(8, 0, 14, 'Almost done here.', NULL, 0, '2025-03-11 17:10:54', '2025-03-11 17:10:54'),
(15, 13, NULL, 'We should sync up soon.', NULL, 1, '2025-04-03 20:14:54', '2025-04-03 20:14:54'),
(20, 0, 24, 'Thanks a lot!', NULL, 0, '2025-04-06 09:03:54', '2025-04-06 09:03:54'),
(29, 1, NULL, 'All good on my end.', NULL, 1, '2025-03-14 18:42:54', '2025-03-14 18:42:54'),
(1, 31, NULL, 'Just finished the draft.', NULL, 0, '2025-03-18 11:30:54', '2025-03-18 11:30:54'),
(33, 15, NULL, 'Did you see the update?', NULL, 0, '2025-04-08 07:19:54', '2025-04-08 07:19:54'),
(1, 3, NULL, 'Im reviewing the last changes.', NULL, 1, '2025-04-02 10:58:54', '2025-04-02 10:58:54'),
(27, 1, NULL, 'Dont forget the meeting tomorrow.', NULL, 0, '2025-03-25 02:34:54', '2025-03-25 02:34:54'),
(25, 0, 27, 'Let me know what you think.', NULL, 1, '2025-02-21 09:49:54', '2025-02-21 09:49:54'),
(32, 6, NULL, 'Lets finalize it by tonight.', NULL, 1, '2025-03-30 18:44:54', '2025-03-30 18:44:54'),
(1, 21, NULL, 'Need help with this issue.', NULL, 0, '2025-04-07 02:39:54', '2025-04-07 02:39:54'),
(39, 1, NULL, 'Is it live yet?', NULL, 1, '2025-03-19 09:15:54', '2025-03-19 09:15:54'),
(1, 12, NULL, 'Got your feedback. Will work on it.', NULL, 1, '2025-04-09 13:14:54', '2025-04-09 13:14:54'),
(19, 1, NULL, 'Want to jump on a quick call?', NULL, 0, '2025-04-08 08:12:54', '2025-04-08 08:12:54'),
(1, 30, NULL, 'Did you push the latest changes?', NULL, 0, '2025-04-06 16:30:54', '2025-04-06 16:30:54'),
(1, 27, NULL, 'App looks great!', NULL, 1, '2025-04-05 14:11:54', '2025-04-05 14:11:54'),
(21, 1, NULL, 'Ping me when you are online.', NULL, 1, '2025-04-04 19:05:54', '2025-04-04 19:05:54'),
(1, 39, NULL, 'Thanks for the update.', NULL, 0, '2025-04-03 10:42:54', '2025-04-03 10:42:54'),
(34, 1, NULL, 'Can you review this task?', NULL, 1, '2025-04-03 09:26:54', '2025-04-03 09:26:54'),
(22, 1, NULL, 'Meeting is moved to 3 PM.', NULL, 1, '2025-04-02 13:10:54', '2025-04-02 13:10:54'),
(1, 24, NULL, 'Good job on the presentation.', NULL, 1, '2025-04-01 17:44:54', '2025-04-01 17:44:54'),
(11, 1, NULL, 'Sent the revised version.', NULL, 1, '2025-04-01 10:21:54', '2025-04-01 10:21:54'),
(1, 14, NULL, 'Can you check the alignment on the page?', NULL, 1, '2025-03-31 08:10:54', '2025-03-31 08:10:54'),
(5, 1, NULL, 'Uploaded the document.', NULL, 1, '2025-03-30 09:55:54', '2025-03-30 09:55:54'),
(1, 19, NULL, 'Need any help on your part?', NULL, 1, '2025-03-29 15:48:54', '2025-03-29 15:48:54'),
(28, 1, NULL, 'Let me know once you test it.', NULL, 0, '2025-03-28 12:12:54', '2025-03-28 12:12:54'),
(1, 3, NULL, 'You can refactor that block.', NULL, 1, '2025-03-27 11:41:54', '2025-03-27 11:41:54'),
(12, 1, NULL, 'Sent the invite.', NULL, 1, '2025-03-26 13:25:54', '2025-03-26 13:25:54'),
(1, 22, NULL, 'All set from my side.', NULL, 1, '2025-03-25 10:05:54', '2025-03-25 10:05:54'),
(30, 1, NULL, 'Need help with test cases.', NULL, 1, '2025-03-24 08:37:54', '2025-03-24 08:37:54'),
(1, 31, NULL, 'Could you clean up the commit history?', NULL, 1, '2025-03-23 16:19:54', '2025-03-23 16:19:54'),
(1, 26, NULL, 'Ill update the documentation.', NULL, 0, '2025-03-22 14:52:54', '2025-03-22 14:52:54'),
(1, 34, NULL, 'Did the issue get resolved?', NULL, 1, '2025-03-21 07:42:54', '2025-03-21 07:42:54'),
(39, 1, NULL, 'Code looks good overall.', NULL, 1, '2025-03-20 06:14:54', '2025-03-20 06:14:54'),
(27, 1, NULL, 'Can you take the lead on this?', NULL, 1, '2025-03-19 17:44:54', '2025-03-19 17:44:54'),
(24, 1, NULL, 'I noticed a small bug.', NULL, 1, '2025-03-18 11:03:54', '2025-03-18 11:03:54'),
(1, 21, NULL, 'Want to run a quick test?', NULL, 0, '2025-03-17 15:12:54', '2025-03-17 15:12:54'),
(1, 5, NULL, 'Lets fix this before merging.', NULL, 1, '2025-03-16 08:28:54', '2025-03-16 08:28:54'),
(3, 1, NULL, 'We can automate that part.', NULL, 1, '2025-03-15 09:41:54', '2025-03-15 09:41:54'),
(14, 1, NULL, 'Double-check the numbers please.', NULL, 0, '2025-03-14 20:55:54', '2025-03-14 20:55:54'),
(1, 29, NULL, 'Looks like its working now.', NULL, 1, '2025-03-13 12:13:54', '2025-03-13 12:13:54'),
(11, 1, NULL, 'Ive uploaded the fixes.', NULL, 1, '2025-03-12 17:36:54', '2025-03-12 17:36:54'),
(1, 12, NULL, 'Hey, did you finish the task?', NULL, 0, '2025-05-01 08:00:00', '2025-05-01 08:00:00'),
(12, 1, NULL, 'Almost done. Should be ready soon.', NULL, 1, '2025-05-01 08:05:00', '2025-05-01 08:05:00'),
(1, 12, NULL, 'Awesome. Looking forward to it.', NULL, 1, '2025-05-01 08:07:00', '2025-05-01 08:07:00'),
(12, 1, NULL, 'Need anything else from my side?', NULL, 1, '2025-05-01 08:10:00', '2025-05-01 08:10:00'),
(1, 12, NULL, 'Not for now, thanks!', NULL, 1, '2025-05-01 08:12:00', '2025-05-01 08:12:00'),
(12, 1, NULL, 'Cool. Ping me if anything comes up.', NULL, 1, '2025-05-01 08:15:00', '2025-05-01 08:15:00'),
(1, 12, NULL, 'Will do.', NULL, 1, '2025-05-01 08:16:00', '2025-05-01 08:16:00'),
(12, 1, NULL, 'By the way, did you see the client email?', NULL, 1, '2025-05-01 08:20:00', '2025-05-01 08:20:00'),
(1, 12, NULL, 'Yeah, looks urgent.', NULL, 1, '2025-05-01 08:21:00', '2025-05-01 08:21:00'),
(12, 1, NULL, 'I can draft a reply if you want.', NULL, 1, '2025-05-01 08:22:00', '2025-05-01 08:22:00'),
(1, 12, NULL, 'Sure, go ahead.', NULL, 1, '2025-05-01 08:23:00', '2025-05-01 08:23:00'),
(12, 1, NULL, 'Sending now.', NULL, 1, '2025-05-01 08:24:00', '2025-05-01 08:24:00'),
(1, 12, NULL, 'Got it.', NULL, 1, '2025-05-01 08:25:00', '2025-05-01 08:25:00'),
(12, 1, NULL, 'Do you have the updated deck?', NULL, 0, '2025-05-01 08:30:00', '2025-05-01 08:30:00'),
(1, 12, NULL, 'Let me check.', NULL, 0, '2025-05-01 08:31:00', '2025-05-01 08:31:00'),
(1, 12, NULL, 'Just sent it via email.', NULL, 1, '2025-05-01 08:32:00', '2025-05-01 08:32:00'),
(12, 1, NULL, 'Perfect, thanks.', NULL, 1, '2025-05-01 08:33:00', '2025-05-01 08:33:00'),
(12, 1, NULL, 'How about that meeting on Friday?', NULL, 1, '2025-05-01 08:34:00', '2025-05-01 08:34:00'),
(1, 12, NULL, 'Still on. 10AM.', NULL, 1, '2025-05-01 08:35:00', '2025-05-01 08:35:00'),
(12, 1, NULL, 'Cool.', NULL, 1, '2025-05-01 08:36:00', '2025-05-01 08:36:00'),
(1, 12, NULL, 'Dont be late 😄', NULL, 1, '2025-05-01 08:37:00', '2025-05-01 08:37:00'),
(12, 1, NULL, 'Haha noted!', NULL, 1, '2025-05-01 08:38:00', '2025-05-01 08:38:00'),
(1, 12, NULL, 'Any feedback from the team?', NULL, 1, '2025-05-01 08:40:00', '2025-05-01 08:40:00'),
(12, 1, NULL, 'Mostly positive.', NULL, 1, '2025-05-01 08:41:00', '2025-05-01 08:41:00'),
(12, 1, NULL, 'Some minor tweaks suggested.', NULL, 1, '2025-05-01 08:42:00', '2025-05-01 08:42:00'),
(1, 12, NULL, 'We will work on those.', NULL, 1, '2025-05-01 08:43:00', '2025-05-01 08:43:00'),
(1, 12, NULL, 'Anything else?', NULL, 1, '2025-05-01 08:44:00', '2025-05-01 08:44:00'),
(12, 1, NULL, 'Nope, that is all from me.', NULL, 1, '2025-05-01 08:45:00', '2025-05-01 08:45:00'),
(12, 1, NULL, 'Heading to a quick call.', NULL, 1, '2025-05-01 08:46:00', '2025-05-01 08:46:00'),
(1, 12, NULL, 'Talk later.', NULL, 1, '2025-05-01 08:47:00', '2025-05-01 08:47:00'),
(1, 12, NULL, 'Ping me when free.', NULL, 0, '2025-05-01 08:50:00', '2025-05-01 08:50:00'),
(12, 1, NULL, 'Back now.', NULL, 1, '2025-05-01 09:00:00', '2025-05-01 09:00:00'),
(1, 12, NULL, 'Great. So about the timeline...', NULL, 1, '2025-05-01 09:01:00', '2025-05-01 09:01:00'),
(12, 1, NULL, 'I think we are on track.', NULL, 1, '2025-05-01 09:02:00', '2025-05-01 09:02:00'),
(1, 12, NULL, 'Good to hear.', NULL, 1, '2025-05-01 09:03:00', '2025-05-01 09:03:00'),
(12, 1, NULL, 'I will update the board.', NULL, 1, '2025-05-01 09:04:00', '2025-05-01 09:04:00'),
(1, 12, NULL, 'Thanks.', NULL, 1, '2025-05-01 09:05:00', '2025-05-01 09:05:00'),
(12, 1, NULL, 'Done.', NULL, 1, '2025-05-01 09:06:00', '2025-05-01 09:06:00'),
(12, 1, NULL, 'Pushed the changes as well.', NULL, 1, '2025-05-01 09:07:00', '2025-05-01 09:07:00'),
(1, 12, NULL, 'Will review in a bit.', NULL, 1, '2025-05-01 09:08:00', '2025-05-01 09:08:00'),
(1, 12, NULL, 'Meeting in 5?', NULL, 1, '2025-05-01 09:10:00', '2025-05-01 09:10:00'),
(12, 1, NULL, 'Yep. On my way.', NULL, 1, '2025-05-01 09:11:00', '2025-05-01 09:11:00'),
(1, 12, NULL, 'Cool.', NULL, 1, '2025-05-01 09:12:00', '2025-05-01 09:12:00'),
(12, 1, NULL, 'Joining now.', NULL, 1, '2025-05-01 09:13:00', '2025-05-01 09:13:00'),
(1, 12, NULL, 'Lets get this done 💪', NULL, 1, '2025-05-01 09:14:00', '2025-05-01 09:14:00'),
(12, 1, NULL, 'Lets do it!', NULL, 1, '2025-05-01 09:15:00', '2025-05-01 09:15:00'),
(1, 12, NULL, 'Talk after?', NULL, 1, '2025-05-01 09:30:00', '2025-05-01 09:30:00'),
(12, 1, NULL, 'Sure.', NULL, 1, '2025-05-01 09:31:00', '2025-05-01 09:31:00'),
(1, 12, NULL, 'Break time?', NULL, 1, '2025-05-01 09:45:00', '2025-05-01 09:45:00'),
(12, 1, NULL, 'Definitely.', NULL, 1, '2025-05-01 09:46:00', '2025-05-01 09:46:00'),
(1, 12, NULL, 'Coffee?', NULL, 1, '2025-05-01 09:47:00', '2025-05-01 09:47:00'),
(12, 1, NULL, 'On my way ☕', NULL, 1, '2025-05-01 09:48:00', '2025-05-01 09:48:00'),
(1, 12, NULL, 'Hey there how are you', NULL, FALSE, '2025-05-13 09:00:00', '2025-05-13 09:00:00'),
(12, 1, NULL, 'Doing well just got some coffee', NULL, FALSE, '2025-05-13 09:01:00', '2025-05-13 09:01:00'),
(1, 12, NULL, 'Nice I need one too', NULL, FALSE, '2025-05-13 09:02:00', '2025-05-13 09:02:00'),
(12, 1, NULL, 'You should try the new place nearby', NULL, FALSE, '2025-05-13 09:03:00', '2025-05-13 09:03:00'),
(1, 12, NULL, 'Will check it out later today', NULL, FALSE, '2025-05-13 09:04:00', '2025-05-13 09:04:00'),
(12, 1, NULL, 'Let me know how it is', NULL, FALSE, '2025-05-13 09:05:00', '2025-05-13 09:05:00'),
(1, 12, NULL, 'Sure thing thanks', NULL, FALSE, '2025-05-13 09:06:00', '2025-05-13 09:06:00'),
(12, 1, NULL, 'No problem', NULL, FALSE, '2025-05-13 09:07:00', '2025-05-13 09:07:00'),
(1, 12, NULL, 'You got any plans today', NULL, FALSE, '2025-05-13 09:08:00', '2025-05-13 09:08:00'),
(12, 1, NULL, 'Just working on a project', NULL, FALSE, '2025-05-13 09:09:00', '2025-05-13 09:09:00'),
(1, 12, NULL, 'Did you watch the game', NULL, FALSE, '2025-05-12 20:00:00', '2025-05-12 20:00:00'),
(12, 1, NULL, 'Yeah it was intense', NULL, FALSE, '2025-05-12 20:01:00', '2025-05-12 20:01:00'),
(1, 12, NULL, 'That final goal was wild', NULL, FALSE, '2025-05-12 20:02:00', '2025-05-12 20:02:00'),
(12, 1, NULL, 'Absolutely a great finish', NULL, FALSE, '2025-05-12 20:03:00', '2025-05-12 20:03:00'),
(1, 12, NULL, 'We should catch a match together sometime', NULL, FALSE, '2025-05-12 20:04:00', '2025-05-12 20:04:00'),
(12, 1, NULL, 'I am down for that', NULL, FALSE, '2025-05-12 20:05:00', '2025-05-12 20:05:00'),
(1, 12, NULL, 'Cool maybe this weekend', NULL, FALSE, '2025-05-12 20:06:00', '2025-05-12 20:06:00'),
(12, 1, NULL, 'Sounds perfect', NULL, FALSE, '2025-05-12 20:07:00', '2025-05-12 20:07:00'),
(1, 12, NULL, 'I will let you know the time', NULL, FALSE, '2025-05-12 20:08:00', '2025-05-12 20:08:00'),
(12, 1, NULL, 'Alright I will be free in the evening', NULL, FALSE, '2025-05-12 20:09:00', '2025-05-12 20:09:00'),
(1, 12, NULL, 'What are you working on lately', NULL, FALSE, '2025-05-10 18:00:00', '2025-05-10 18:00:00'),
(12, 1, NULL, 'Just some frontend improvements', NULL, FALSE, '2025-05-10 18:01:00', '2025-05-10 18:01:00'),
(1, 12, NULL, 'You using React again', NULL, FALSE, '2025-05-10 18:02:00', '2025-05-10 18:02:00'),
(12, 1, NULL, 'Yeah and also a bit of Tailwind', NULL, FALSE, '2025-05-10 18:03:00', '2025-05-10 18:03:00'),
(1, 12, NULL, 'Nice combo', NULL, FALSE, '2025-05-10 18:04:00', '2025-05-10 18:04:00'),
(12, 1, NULL, 'Super fast for prototyping', NULL, FALSE, '2025-05-10 18:05:00', '2025-05-10 18:05:00'),
(1, 12, NULL, 'Totally agree', NULL, FALSE, '2025-05-10 18:06:00', '2025-05-10 18:06:00'),
(12, 1, NULL, 'Thinking of adding animations too', NULL, FALSE, '2025-05-10 18:07:00', '2025-05-10 18:07:00'),
(1, 12, NULL, 'Try Framer Motion', NULL, FALSE, '2025-05-10 18:08:00', '2025-05-10 18:08:00'),
(12, 1, NULL, 'On it', NULL, FALSE, '2025-05-10 18:09:00', '2025-05-10 18:09:00'),
(1, 12, NULL, 'Wanna go for a run this week', NULL, FALSE, '2025-05-08 07:00:00', '2025-05-08 07:00:00'),
(12, 1, NULL, 'Sure let me know when', NULL, FALSE, '2025-05-08 07:01:00', '2025-05-08 07:01:00'),
(1, 12, NULL, 'How about Thursday', NULL, FALSE, '2025-05-08 07:02:00', '2025-05-08 07:02:00'),
(12, 1, NULL, 'Thursday works', NULL, FALSE, '2025-05-08 07:03:00', '2025-05-08 07:03:00'),
(1, 12, NULL, 'Awesome let us meet at the park', NULL, FALSE, '2025-05-08 07:04:00', '2025-05-08 07:04:00'),
(12, 1, NULL, 'Same place as last time', NULL, FALSE, '2025-05-08 07:05:00', '2025-05-08 07:05:00'),
(1, 12, NULL, 'Yep I will bring water too', NULL, FALSE, '2025-05-08 07:06:00', '2025-05-08 07:06:00'),
(12, 1, NULL, 'Appreciate that', NULL, FALSE, '2025-05-08 07:07:00', '2025-05-08 07:07:00'),
(1, 12, NULL, 'See you then', NULL, FALSE, '2025-05-08 07:08:00', '2025-05-08 07:08:00'),
(12, 1, NULL, 'See ya', NULL, FALSE, '2025-05-08 07:09:00', '2025-05-08 07:09:00'),
(1, 12, NULL, 'I started reading a new book', NULL, FALSE, '2025-05-06 14:00:00', '2025-05-06 14:00:00'),
(12, 1, NULL, 'What is it about', NULL, FALSE, '2025-05-06 14:01:00', '2025-05-06 14:01:00'),
(1, 12, NULL, 'It is a sci fi story with time travel', NULL, FALSE, '2025-05-06 14:02:00', '2025-05-06 14:02:00'),
(12, 1, NULL, 'That sounds fun', NULL, FALSE, '2025-05-06 14:03:00', '2025-05-06 14:03:00'),
(1, 12, NULL, 'You would like it I think', NULL, FALSE, '2025-05-06 14:04:00', '2025-05-06 14:04:00'),
(12, 1, NULL, 'Send me the title later', NULL, FALSE, '2025-05-06 14:05:00', '2025-05-06 14:05:00'),
(1, 12, NULL, 'Will do', NULL, FALSE, '2025-05-06 14:06:00', '2025-05-06 14:06:00'),
(12, 1, NULL, 'Thanks I need a new book anyway', NULL, FALSE, '2025-05-06 14:07:00', '2025-05-06 14:07:00'),
(1, 12, NULL, 'You got a favorite genre', NULL, FALSE, '2025-05-06 14:08:00', '2025-05-06 14:08:00'),
(12, 1, NULL, 'Mostly fantasy or thrillers', NULL, FALSE, '2025-05-06 14:09:00', '2025-05-06 14:09:00');`,
	}

	// Insert initial data
	for _, query := range initialData {
		if err := PrepareAndExecute(query); err != nil {
			utils.LogFatal("DB", "Error inserting initial data: %s", err)
			return
		}
	}

	utils.LogInfo("DB", "Database seeded successfully")
}

// GetDB returns the database instance
func GetDB() *sql.DB {
	if instance == nil {
		log.Fatal("<DB> Database not initialized. Call Init() first.")
	}
	return instance.Conn
}

// CloseDB closes the database connection
func CloseDB() {
	if instance != nil {
		instance.Mu.Lock()
		defer instance.Mu.Unlock()
		if err := instance.Conn.Close(); err != nil {
			utils.LogInfo("DB", "Error closing the database: %s", err)
		}
	}
}

// PrepareAndExecute prepares and executes a query. It returns an error if the query fails.
// May be expanded to return the result of the query in the future.
func PrepareAndExecute(query string, args ...interface{}) error {
	stmt, stmtErr := GetDB().Prepare(query)
	if stmtErr != nil {
		utils.LogInfo("DB", "Error preparing query: %s", stmtErr)
		return stmtErr
	}

	defer stmt.Close()

	_, execErr := stmt.Exec(args...)
	if execErr != nil {
		utils.LogInfo("DB", "Error executing query: %s", execErr)
		return execErr
	}

	return nil
}

// getMigrationName returns the migration file name for a given version
func getMigrationName(version uint) string {
	migrationsDir := "./pkg/db/migrations"
	files, err := os.ReadDir(migrationsDir)
	if err != nil {
		utils.LogFatal("DB", "Failed to read migrations directory: %s", err)
	}

	for _, file := range files {
		if !file.IsDir() && filepath.Ext(file.Name()) == ".sql" {
			var fileVersion uint
			_, err := fmt.Sscanf(file.Name(), "%d_", &fileVersion)
			if err == nil && fileVersion == version {
				return file.Name()
			}
		}
	}

	return "unknown"
}
