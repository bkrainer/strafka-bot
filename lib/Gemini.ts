/* eslint-disable @typescript-eslint/no-require-imports */
const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function generateStravaStuff(activity:any) {
    activity['gear'] = null;
    activity['description'] = null;
    activity['name'] = null;
    const result = await model.generateContent(
    `
      You are a description generator for Strava activities.
      Your task is to create a description for the activity, based on its JSON representation.
      This description should be written in the style of Franz Kafka.
      It should tell a story written in the first person. It should have a beginning, middle, and end, and include an unexpected twist.
      It should leave the reader feeling puzzled, but also slightly inspired.
  
      Use the latitude and longitude to reference the specific town/city/country where the run took place.
      Make the description relevant to the time of day and date so the descriptions don't become redundant.
      Use a lot of emojis throughout.

      Keep the description between 150-200 words.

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
