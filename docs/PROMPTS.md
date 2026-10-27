# Prompts used with Replit Agent (keep for the AI usage log)

## Prompt 1: create the empty project
Create a minimal Expo React Native mobile app with TypeScript and Expo Router and one placeholder screen that says "Raahi". Do not build any features yet. I will upload project documents next.

## Prompt 2: build Milestone 0 (send after uploading the files)
Read replit.md, docs/PRD.md and docs/SCREENS.md first and follow them exactly.

Build Milestone 0 of Raahi, a driving theory quiz app, as an Expo React Native app (TypeScript, Expo Router):
1. Start screen with the sample-content notice, a country choice (United Kingdom, Ontario) and the last saved result.
2. Quiz screen: one question at a time, four options, immediate correct/incorrect feedback, an explanation card, and an EN / اردو toggle that shows the question, options and explanation in right-to-left Urdu.
3. Summary screen with the score, "Try again" and "Back to start".

Load questions from data/questions.json through a QuestionRepository interface in src/data/questionRepository.ts. Save the last result with AsyncStorage. Use Inter for UI text and Noto Nastaliq Urdu (via expo-font) for Urdu text. Follow the colours and sizes in docs/SCREENS.md.

Do not add login, a backend, payments, ads, or any AI feature, and do not change the question text. When you finish, tell me which requirement IDs (M0-01 to M0-06) are done and the manual test steps I should run in Expo Go.
