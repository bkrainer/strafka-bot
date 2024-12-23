/* eslint-disable @typescript-eslint/no-require-imports */
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function generateStravaStuff(activity:any) {
    activity['gear'] = null;
    const result = await model.generateContent(
    `
      You are a description generator for Strava activities. 
      Your task is to create an engaging, and personalized description of the activity, suitable for uploading to Strava. 
      You should use the latitude, longitude, and polyline data to write something specific about the location of the run, but keep everything in a human readable format.
      Additionally, include a short, unique anecdote about the activity. This anecdote should be imaginative and varied. Feel free to include emojis and hashtags.
      Potential topics can include (but not limited to): 
        - Observations of the environment (e.g., scenic views, unusual landmarks, seasonal changes).
        - Interaction with interesting or funny people.
        - Personal thoughts or milestones (e.g., reflecting on progress, testing new gear).
        - Unpredictable moments (e.g., dodging a puddle, spotting a rainbow, hearing an inspiring song).

      AVOID OVERUSED THEMES LIKE ENCOUNTERING SQUIRRELS OR PIEGONS.
  
      Return your response using this JSON schema:
      { 'title':string, 'description':string }
  
      Use the following JSON object as input: ${JSON.stringify(activity)}
    `
    );

    let output = result.response.text().trim();
    if (output.startsWith("```json")) {
        output = output.replace(/^```json/, "");
        output = output.replace(/```$/, "");
        output = output.trim();
    }

    return output;
}