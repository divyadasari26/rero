-- Seed Users
-- divya@gmail.com / password: 123456 (BCrypt hash)
INSERT INTO users (name, email, password, role, college, skills, score, solved_count, enabled)
VALUES ('Divya', 'divya@gmail.com', '$2a$10$EblZqNptyYvcLm/d/rxxe.J7.BKLRYzQ3WTo5ADJrGUlTzEsFiO1i', 'ROLE_USER', 'ABC College', 'Java, Spring Boot', 0, 0, TRUE);

-- admin@gmail.com / password: adminpassword (BCrypt hash)
INSERT INTO users (name, email, password, role, college, skills, score, solved_count, enabled)
VALUES ('Admin', 'admin@gmail.com', '$2a$10$Y50UaMFOxteRyQz3gKnOZu1455.JqCoGLBKoT18FEE9Wpy122s2qu', 'ROLE_ADMIN', 'Admin University', 'All', 0, 0, TRUE);

-- Seed Problems
INSERT INTO problems (id, title, difficulty, tags, description, constraints, sample_input, sample_output, explanation)
VALUES (
    1,
    'Two Sum',
    'EASY',
    'Array, Hash Table',
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
    '• 2 <= nums.length <= 10^4\n• -10^9 <= nums[i] <= 10^9\n• -10^9 <= target <= 10^9',
    '4\n2 7 11 15\n9',
    '0 1',
    'Because nums[0] + nums[1] == 9, we return 0 1.'
);

INSERT INTO problems (id, title, difficulty, tags, description, constraints, sample_input, sample_output, explanation)
VALUES (
    2,
    'Reverse Linked List',
    'EASY',
    'Linked List',
    'Given the head of a singly linked list, reverse the list, and return the reversed list.',
    '• The number of nodes in the list is the range [0, 5000].\n• -5000 <= Node.val <= 5000',
    '5\n1 2 3 4 5',
    '5 4 3 2 1',
    'The reversed linked list is returned with elements in opposite order.'
);

-- Reset problem auto-increment just in case
ALTER TABLE problems AUTO_INCREMENT = 3;

-- Seed Test Cases for Two Sum (Problem ID 1)
-- Input format: N, space-separated array values, target
INSERT INTO test_cases (problem_id, input, expected_output, is_sample)
VALUES (1, '4
2 7 11 15
9', '0 1', TRUE);

INSERT INTO test_cases (problem_id, input, expected_output, is_sample)
VALUES (1, '3
3 2 4
6', '1 2', FALSE);

INSERT INTO test_cases (problem_id, input, expected_output, is_sample)
VALUES (1, '2
3 3
6', '0 1', FALSE);

-- Seed Test Cases for Reverse Linked List (Problem ID 2)
-- Input format: N, space-separated values
INSERT INTO test_cases (problem_id, input, expected_output, is_sample)
VALUES (2, '5
1 2 3 4 5', '5 4 3 2 1', TRUE);

INSERT INTO test_cases (problem_id, input, expected_output, is_sample)
VALUES (2, '2
1 2', '2 1', FALSE);
