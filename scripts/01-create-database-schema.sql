-- Schema DB

-- People
CREATE TABLE IF NOT EXISTS people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100),
  middle_name VARCHAR(100),
  last_name VARCHAR(100),
  maiden_name VARCHAR(100),
  suffix VARCHAR(20),
  gender VARCHAR(10) CHECK (gender IN ('Male', 'Female', 'Unknown')),
  birth_date DATE,
  birth_place VARCHAR(255),
  death_date DATE,
  death_place VARCHAR(255),
  is_living BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Relationships
CREATE TABLE IF NOT EXISTS relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person1_id UUID REFERENCES people(id) ON DELETE CASCADE,
  person2_id UUID REFERENCES people(id) ON DELETE CASCADE,
  relationship_type VARCHAR(20) NOT NULL CHECK (
    relationship_type IN ('parent', 'child', 'spouse', 'sibling')
  ),
  start_date DATE,
  end_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(person1_id, person2_id, relationship_type)
);

-- Family trees
CREATE TABLE IF NOT EXISTS family_trees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  root_person_id UUID REFERENCES people(id),
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tree memberships
CREATE TABLE IF NOT EXISTS tree_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID REFERENCES family_trees(id) ON DELETE CASCADE,
  person_id UUID REFERENCES people(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tree_id, person_id)
);

-- GEDCOM imports
CREATE TABLE IF NOT EXISTS gedcom_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename VARCHAR(255) NOT NULL,
  tree_id UUID REFERENCES family_trees(id) ON DELETE CASCADE,
  import_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  people_imported INTEGER DEFAULT 0,
  relationships_imported INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'completed' CHECK (
    status IN ('pending', 'processing', 'completed', 'failed')
  ),
  error_message TEXT
);

-- Sources
CREATE TABLE IF NOT EXISTS sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  author VARCHAR(255),
  publication_info TEXT,
  repository VARCHAR(255),
  call_number VARCHAR(100),
  url TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Citations
CREATE TABLE IF NOT EXISTS citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id UUID REFERENCES people(id) ON DELETE CASCADE,
  source_id UUID REFERENCES sources(id) ON DELETE CASCADE,
  page_number VARCHAR(50),
  citation_text TEXT,
  confidence_level INTEGER CHECK (confidence_level BETWEEN 1 AND 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_people_names ON people(last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_people_dates ON people(birth_date, death_date);
CREATE INDEX IF NOT EXISTS idx_people_places ON people(birth_place, death_place);
CREATE INDEX IF NOT EXISTS idx_relationships_person1 ON relationships(person1_id);
CREATE INDEX IF NOT EXISTS idx_relationships_person2 ON relationships(person2_id);
CREATE INDEX IF NOT EXISTS idx_tree_memberships_tree ON tree_memberships(tree_id);
CREATE INDEX IF NOT EXISTS idx_tree_memberships_person ON tree_memberships(person_id);
CREATE INDEX IF NOT EXISTS idx_citations_person ON citations(person_id);
CREATE INDEX IF NOT EXISTS idx_citations_source ON citations(source_id);

-- Triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_people_updated_at BEFORE UPDATE ON people
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_family_trees_updated_at BEFORE UPDATE ON family_trees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
