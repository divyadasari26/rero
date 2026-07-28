CREATE TABLE contests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL
);

CREATE TABLE contest_problems (
    contest_id BIGINT NOT NULL,
    problem_id BIGINT NOT NULL,
    PRIMARY KEY (contest_id, problem_id),
    FOREIGN KEY (contest_id) REFERENCES contests(id) ON DELETE CASCADE,
    FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE
);

-- Seed Contests
-- 1. Active Contest: SkillHub Launch Challenge
INSERT INTO contests (id, title, description, start_time, end_time)
VALUES (1, 'SkillHub Launch Challenge', 'Welcome to the inaugural SkillHub contest! Solve these starter problems to kick off your platform score.', CURRENT_TIMESTAMP - INTERVAL 1 DAY, CURRENT_TIMESTAMP + INTERVAL 7 DAY);

-- 2. Upcoming Contest: Weekly Algorithms Contest #1
INSERT INTO contests (id, title, description, start_time, end_time)
VALUES (2, 'Weekly Algorithms Contest #1', 'Join our first weekly challenge to test your algorithms and data structures speed.', CURRENT_TIMESTAMP + INTERVAL 3 DAY, CURRENT_TIMESTAMP + INTERVAL 4 DAY);

-- 3. Past Contest: ByteCraft Warmup 2026
INSERT INTO contests (id, title, description, start_time, end_time)
VALUES (3, 'ByteCraft Warmup 2026', 'A practice matchup to test compiler compatibility and speed.', CURRENT_TIMESTAMP - INTERVAL 15 DAY, CURRENT_TIMESTAMP - INTERVAL 14 DAY);

-- Map problems to contests
-- Active contest gets problems 1 and 2
INSERT INTO contest_problems (contest_id, problem_id) VALUES (1, 1);
INSERT INTO contest_problems (contest_id, problem_id) VALUES (1, 2);

-- Past contest gets problem 1
INSERT INTO contest_problems (contest_id, problem_id) VALUES (3, 1);

-- Reset auto-increment
ALTER TABLE contests AUTO_INCREMENT = 4;
