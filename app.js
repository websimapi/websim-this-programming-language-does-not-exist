const { useState, useEffect, useRef } = React;
const { createRoot } = ReactDOM;

// Main application component
function App() {
  // Subscribe to peer updates
  const [peers, setPeers] = useState({});
  
  useEffect(() => {
    const unsubscribe = room.party.subscribe((newPeers) => {
      setPeers(newPeers);
    });
    
    return () => unsubscribe();
  }, []);

  // Use React's useSyncExternalStore to sync with the languages collection
  const languages = React.useSyncExternalStore(
    room.collection('language').subscribe,
    room.collection('language').getList
  );

  return (
    <div className="container">
      <Header peers={peers} />
      <GeneratorForm />
      <LanguageGallery languages={languages} />
    </div>
  );
}

// Header component
function Header({ peers }) {
  return (
    <div className="header">
      <h1>This Programming Language Does Not Exist</h1>
      <p>Generate fictional programming languages with detailed descriptions and logos. All languages are created using AI and do not actually exist!</p>
      
      <div className="online-users">
        <p><strong>{Object.keys(peers).length} people online:</strong></p>
        {Object.entries(peers).slice(0, 10).map(([id, peer]) => (
          <div key={id} className="user-badge">
            <img 
              src={`https://images.websim.ai/avatar/${peer.username}`} 
              alt={peer.username} 
              className="user-avatar" 
            />
            <span>{peer.username}</span>
          </div>
        ))}
        {Object.keys(peers).length > 10 && <span>+{Object.keys(peers).length - 10} more</span>}
      </div>
    </div>
  );
}

// Generator form component
function GeneratorForm() {
  const [formState, setFormState] = useState({
    name: '',
    paradigm: 'Object-Oriented',
    influence: '',
    features: '',
    difficulty: 'Intermediate'
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setError(null);
    
    try {
      // 1. Generate language description using LLM
      const languageData = await window.generators.generateLanguageDescription(formState);
      
      // 2. Generate language image based on description
      const imageUrl = await window.generators.generateLanguageImage(languageData);
      
      // 3. Save to the database
      await room.collection('language').create({
        ...languageData,
        imageUrl,
        createdAt: new Date().toISOString(),
      });
      
      // Reset form after successful generation
      setFormState({
        name: '',
        paradigm: 'Object-Oriented',
        influence: '',
        features: '',
        difficulty: 'Intermediate'
      });
      
    } catch (error) {
      console.error("Error in generation process:", error);
      setError("Failed to generate language. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };
  
  return (
    <div className="form-container">
      <h2 className="form-title">Generate a New Programming Language</h2>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label htmlFor="name">Language Name:</label>
          <input 
            type="text" 
            id="name" 
            name="name" 
            value={formState.name} 
            onChange={handleChange} 
            placeholder="e.g. Synthrax, NeuroPL, Quantifier" 
            required 
          />
        </div>
        
        <div className="input-group">
          <label htmlFor="paradigm">Programming Paradigm:</label>
          <select id="paradigm" name="paradigm" value={formState.paradigm} onChange={handleChange}>
            <option value="Object-Oriented">Object-Oriented</option>
            <option value="Functional">Functional</option>
            <option value="Procedural">Procedural</option>
            <option value="Logic">Logic</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Declarative">Declarative</option>
            <option value="Data-Flow">Data-Flow</option>
            <option value="Reactive">Reactive</option>
          </select>
        </div>
        
        <div className="input-group">
          <label htmlFor="influence">Influenced By (real languages):</label>
          <input 
            type="text" 
            id="influence" 
            name="influence" 
            value={formState.influence} 
            onChange={handleChange} 
            placeholder="e.g. Python, Rust, Haskell" 
            required 
          />
        </div>
        
        <div className="input-group">
          <label htmlFor="features">Key Features:</label>
          <textarea 
            id="features" 
            name="features" 
            value={formState.features} 
            onChange={handleChange} 
            placeholder="e.g. Memory safety, pattern matching, metaprogramming" 
            required 
          />
        </div>
        
        <div className="input-group">
          <label htmlFor="difficulty">Difficulty Level:</label>
          <select id="difficulty" name="difficulty" value={formState.difficulty} onChange={handleChange}>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>
        
        <button type="submit" disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Generate Language'}
        </button>
      </form>
      
      {isGenerating && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Creating your programming language... this may take a moment.</p>
        </div>
      )}
    </div>
  );
}

// Language gallery component
function LanguageGallery({ languages }) {
  // Sort languages by creation date (newest first)
  const sortedLanguages = [...languages].sort((a, b) => 
    new Date(b.created_at) - new Date(a.created_at)
  );
  
  if (sortedLanguages.length === 0) {
    return (
      <div className="gallery-empty">
        <h2>Language Gallery</h2>
        <p>No languages have been generated yet. Be the first to create one!</p>
      </div>
    );
  }
  
  return (
    <div>
      <h2>Language Gallery</h2>
      <div className="gallery">
        {sortedLanguages.map((language) => (
          <LanguageCard key={language.id} language={language} />
        ))}
      </div>
    </div>
  );
}

// Individual language card component
function LanguageCard({ language }) {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="card">
      <img 
        src={language.imageUrl} 
        alt={`${language.name} logo`} 
        className="card-image" 
      />
      <div className="card-content">
        <h3 className="card-title">{language.name}</h3>
        <p className="card-description">{language.tagline}</p>
        <div className="card-meta">
          <span>Created in {language.year}</span>
          <div className="user-info">
            <img 
              src={`https://images.websim.ai/avatar/${language.username}`} 
              alt={language.username} 
              className="user-avatar" 
            />
            <span>{language.username}</span>
          </div>
        </div>
        
        <button onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show Less' : 'Learn More'}
        </button>
        
        {expanded && (
          <div className="language-details">
            <h4>About {language.name}</h4>
            <p>{language.fullDescription}</p>
            
            <h4>Created By</h4>
            <p>{language.creator}</p>
            
            <h4>Primary Use Cases</h4>
            <ul className="features-list">
              {language.useCases.map((useCase, i) => (
                <li key={i}>{useCase}</li>
              ))}
            </ul>
            
            <h4>Key Strengths</h4>
            <ul className="features-list">
              {language.strengths.map((strength, i) => (
                <li key={i}>{strength}</li>
              ))}
            </ul>
            
            <h4>Limitations</h4>
            <ul className="features-list">
              {language.weaknesses.map((weakness, i) => (
                <li key={i}>{weakness}</li>
              ))}
            </ul>
            
            <h4>Code Example</h4>
            <pre className="syntax-highlight">{language.codeExample}</pre>
            
            <h4>History</h4>
            <p>{language.history}</p>
            
            <h4>Compared to Other Languages</h4>
            <p>{language.comparison}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// Render the app
const root = createRoot(document.getElementById('app'));
root.render(<App />);

