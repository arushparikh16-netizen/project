// script.js
async function analyzeText() {
    const textInput = document.getElementById('textInput').value;
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loader = document.getElementById('loader');
    const results = document.getElementById('results');

    if (!textInput.trim()) {
        alert("Please enter some text to analyze!");
        return;
    }

    // Update UI for loading state
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";
    loader.classList.remove('hidden');
    results.classList.add('hidden');

    try {
        // Send request to our Node.js backend
        const response = await fetch('http://localhost:3000/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: textInput })
        });

        if (!response.ok) {
            throw new Error("Failed to communicate with server.");
        }

        const data = await response.json();

        // Populate Scores
        document.getElementById('score-accuracy').textContent = data.scores.accuracy;
        document.getElementById('score-clarity').textContent = data.scores.clarity;
        document.getElementById('score-depth').textContent = data.scores.depth;

        // Populate Text Sections
        document.getElementById('factCheckText').textContent = data.factCheck;
        document.getElementById('understandingText').textContent = data.understandingLevel;

        // Populate Lists (Mistakes & Questions)
        populateList('mistakesList', data.mistakes);
        populateList('questionsList', data.questions);

        // Show Results
        results.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert("An error occurred during analysis. Check the console for details.");
    } finally {
        // Reset Button and Loader
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Text";
        loader.classList.add('hidden');
    }
}

// Helper function to dynamically create list items
function populateList(elementId, itemsArray) {
    const listElement = document.getElementById(elementId);
    listElement.innerHTML = ""; // clear previous results
    
    if (itemsArray && itemsArray.length > 0) {
        itemsArray.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            listElement.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = "None detected.";
        listElement.appendChild(li);
    }
}