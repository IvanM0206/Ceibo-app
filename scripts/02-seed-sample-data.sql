-- Adding sample genealogy data for testing and demonstration

-- Insert sample people
INSERT INTO people (id, first_name, last_name, gender, birth_date, birth_place, death_date, death_place, is_living) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'John', 'Smith', 'Male', '1920-05-15', 'New York, NY', '1995-12-03', 'Boston, MA', false),
('550e8400-e29b-41d4-a716-446655440002', 'Mary', 'Johnson', 'Female', '1925-08-22', 'Boston, MA', '2010-03-18', 'Boston, MA', false),
('550e8400-e29b-41d4-a716-446655440003', 'Robert', 'Smith', 'Male', '1950-03-10', 'Boston, MA', NULL, NULL, true),
('550e8400-e29b-41d4-a716-446655440004', 'Susan', 'Davis', 'Female', '1952-11-05', 'Chicago, IL', NULL, NULL, true),
('550e8400-e29b-41d4-a716-446655440005', 'Michael', 'Smith', 'Male', '1975-07-20', 'Boston, MA', NULL, NULL, true),
('550e8400-e29b-41d4-a716-446655440006', 'Jennifer', 'Wilson', 'Female', '1978-02-14', 'Seattle, WA', NULL, NULL, true),
('550e8400-e29b-41d4-a716-446655440007', 'Emily', 'Smith', 'Female', '2005-09-12', 'Boston, MA', NULL, NULL, true),
('550e8400-e29b-41d4-a716-446655440008', 'James', 'Smith', 'Male', '2008-04-30', 'Boston, MA', NULL, NULL, true);

-- Insert relationships
INSERT INTO relationships (person1_id, person2_id, relationship_type, start_date) VALUES
-- John and Mary are spouses
('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'spouse', '1948-06-15'),
-- John is parent to Robert
('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440003', 'parent', NULL),
-- Mary is parent to Robert
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003', 'parent', NULL),
-- Robert and Susan are spouses
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', 'spouse', '1973-09-22'),
-- Robert is parent to Michael
('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440005', 'parent', NULL),
-- Susan is parent to Michael
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440005', 'parent', NULL),
-- Michael and Jennifer are spouses
('550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440006', 'spouse', '2003-05-10'),
-- Michael is parent to Emily and James
('550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440007', 'parent', NULL),
('550e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440008', 'parent', NULL),
-- Jennifer is parent to Emily and James
('550e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440007', 'parent', NULL),
('550e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440008', 'parent', NULL),
-- Emily and James are siblings
('550e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440008', 'sibling', NULL);

-- Create a sample family tree
INSERT INTO family_trees (id, name, description, root_person_id, is_public) VALUES
('660e8400-e29b-41d4-a716-446655440001', 'Smith Family Tree', 'The Smith family genealogy spanning four generations', '550e8400-e29b-41d4-a716-446655440001', true);

-- Add all people to the family tree
INSERT INTO tree_memberships (tree_id, person_id) VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440003'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440004'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440005'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440006'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440007'),
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440008');

-- Add sample sources
INSERT INTO sources (id, title, author, publication_info, repository) VALUES
('770e8400-e29b-41d4-a716-446655440001', '1920 United States Federal Census', 'U.S. Census Bureau', 'Year: 1920; Census Place: New York, New York', 'National Archives'),
('770e8400-e29b-41d4-a716-446655440002', 'Massachusetts Birth Records', 'Massachusetts Vital Records', 'Volume 125, Page 45', 'Massachusetts State Archives');

-- Add sample citations
INSERT INTO citations (person_id, source_id, page_number, citation_text, confidence_level) VALUES
('550e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', '15', 'John Smith, age 25, born New York', 4),
('550e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440002', '45', 'Robert Smith, born March 10, 1950, Boston, MA', 5);
