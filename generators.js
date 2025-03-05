// Function to generate programming language description using LLM
async function generateLanguageDescription(options) {
  const { name, paradigm, influence, features, difficulty } = options;
  
  const prompt = `Create a detailed description of a programming language called "${name}" that does not actually exist.
  
Make it seem realistic and believable, with the following characteristics:
- Paradigm: ${paradigm}
- Main influence(s): ${influence}
- Key features: ${features}
- Difficulty level: ${difficulty}

Include the following in your response formatted as JSON:
1. A brief tagline or slogan for the language
2. Year it was "created"
3. A fictional creator or team
4. Primary use cases
5. A brief code example with syntax highlighting
6. Main strengths
7. Main weaknesses
8. A short "history" of how it was developed
9. An explanation of how it differs from similar real languages

Return only valid JSON with the following structure:
{
  "name": "${name}",
  "tagline": "The tagline",
  "year": "Year created",
  "creator": "Creator name/team",
  "paradigm": "${paradigm}",
  "useCases": ["use case 1", "use case 2"],
  "strengths": ["strength 1", "strength 2"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "codeExample": "// code example here\\nfunction example() {\\n  // do something\\n}",
  "history": "Brief history",
  "comparison": "Comparison to real languages",
  "fullDescription": "Full detailed description here"
}`;

  try {
    const completion = await websim.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      json: true,
    });
    
    return JSON.parse(completion.content);
  } catch (error) {
    console.error("Error generating language description:", error);
    throw error;
  }
}

// Function to generate an image based on language description
async function generateLanguageImage(languageData) {
  const { name, tagline, paradigm, useCases, strengths } = languageData;
  
  const imagePrompt = `Create a visually striking, professional logo or symbolic representation for a fictional programming language called "${name}".

Key information about this language:
- Tagline: "${tagline}"
- Paradigm: ${paradigm}
- Main use cases: ${useCases.join(', ')}
- Key strengths: ${strengths.join(', ')}

The image should be modern, tech-focused, abstract, and suitable for a programming language. Include visual elements that suggest code, data flow, or the language's paradigm. Use a color scheme that reflects the language's character. Make it look like a real programming language logo that would appeal to developers.`;

  try {
    const result = await websim.imageGen({
      prompt: imagePrompt,
      aspect_ratio: "1:1",
    });
    
    return result.url;
  } catch (error) {
    console.error("Error generating language image:", error);
    throw error;
  }
}

// Export functions
window.generators = {
  generateLanguageDescription,
  generateLanguageImage,
};

