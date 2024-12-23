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
      This description should be thoughtful, poetic, and funny. Be sure to include relevant emojis and hashtags.
      You should use the latitude, longitude, and polyline data to write something specific about the location of the run, but keep everything in a human readable format.
      Additionally, include an interesting anecdote about the activity. Avoid overused or repetitive themes like squirrels, pigeons, or overly generic wildlife encounters. Instead, choose one of these themes:
        - Observing unique aspects of nature (e.g., a particularly striking tree, a colorful sunset).
        - Highlighting the weather (e.g., battling strong winds, running through light snow).
        - Interacting with people (e.g., passing other runners or cheerful neighbors).
  
      Make the description relevant to the location, time of day, and time of year, so these descriptions don't become redundant.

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