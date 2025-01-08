/* eslint-disable @typescript-eslint/no-require-imports */
const { GoogleGenerativeAI } = require("@google/generative-ai");
import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function generateStravaStuff(activity:any, stayOnCurrentChapter:boolean, resetChapter:boolean) {
    activity['gear'] = null;
    activity['description'] = null;

    let previousChapter:string = await redis.get("previous_chapter") as string;
    let previousChapterTitle:string = await redis.get("previous_chapter_title") as string;
    if (!previousChapter || resetChapter) {
      previousChapter = "";
      previousChapterTitle = "Chapter 0";
    }

    console.log(previousChapterTitle);
    console.log(previousChapter);

    const result = await model.generateContent(
    `
      You are a description generator for Strava activities.
      Your task is to create a title and description for the activity, based on its JSON representation.
      This description should be written in the style of Franz Kafka.
      It should be a 100 word chapter as part of a larger story.
      It should be written in the first person.
      It should end with a cliff hanger.
  
      Use the latitude and longitude to reference the specific town/city/country where the run took place.
      Avoid outputting GPS coordinates.
      Make the description relevant to the time of day and date so the descriptions don't become redundant.
      Use a lot of emojis throughout.

      It should also pick up where the previous chapter left off, and resolve the previous chapter's cliff hanger. Here is the text of the previous chapter: ${previousChapter}
      The chapter titles should be numbered, increasing by 1 each time, and follow the format Chapter X: <CHAPTER_NAME>. Here is the previous chapter title: ${previousChapterTitle}

      Return your response using this JSON schema:
      { 'chapter_title':string, 'description':string }
  
      Use the following JSON object as input: ${JSON.stringify(activity)}
    `
    );

    let output = result.response.text().trim();
    if (output.startsWith("```json")) {
        output = output.replace(/^```json/, "");
        output = output.replace(/```$/, "");
        output = output.trim();
    }

    const structured = JSON.parse(output);
    if (resetChapter) {
      await redis.set("previous_chapter", "");
      await redis.set("previous_chapter_title", "");
    }
    if(stayOnCurrentChapter) {
      return structured;
    }

    await redis.set("previous_chapter", structured.description);
    await redis.set("previous_chapter_title", structured.chapter_title);

    return structured;
}
