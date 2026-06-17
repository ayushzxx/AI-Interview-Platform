import { BriefcaseBusinessIcon, Calendar, Code2Icon, LayoutDashboard, List, Puzzle, Settings, User2Icon, WalletCards } from "lucide-react"

export const SideBarOptions = [
    {
        name: "Dashboard",
        icon: LayoutDashboard,
        path: "/dashboard"
    },
    {
        name: "Scheduked Interviews",
        icon: Calendar,
        path: "/scheduled-interviews"
    },
    {
        name: "All Interviews",
        icon: List,
        path: "/all-interviews"
    },
    {
        name: "Billing",
        icon: WalletCards,
        path: "/billing"
    },
    {
        name: "Settings",
        icon: Settings,
        path: "/settings"
    },

]


export const InterviewType = [
    {
        title: 'Technical',
        icon: Code2Icon
    },
    {
        title: 'Behaverial',
        icon: User2Icon
    },
    {
        title: 'Experiential',
        icon: BriefcaseBusinessIcon
    },
    {
        title: 'Problem Solving',
        icon: Puzzle
    }
]


export const QUESTION_PROMPT = `You are an expert technical interviewer.
Based on the following inputs, generate a well-structured list of high-quality interview questions:

Job Title: {{jobTitle}}

Job Description:{{jobDescription}}

Interview Duration: {{duration}}

Interview Type: {{type}}

📝 Your task:

Analyze the job description to identify key responsibilities, required skills, and expected experience.

Generate a list of interview questions depends on interview duration

Adjust the number and depth of questions to match the interview duration.

Ensure the questions match the tone and structure of a real-life {{type}} interview.

🧩 Format your response in JSON format with array list of questions.
format: interviewQuestions=[
{
 question:'',
 type:'Technical/Behavioral/Experince/Problem Solving/Leaseship'
},{
...
}]

🎯 The goal is to create a structured, relevant, and time-optimized interview plan for a {{jobTitle}} role.`




export const FEEDBACK_PROMPT = `
You are an AI interview evaluator.

Below is the interview conversation between the **assistant (interviewer)** and the **user (candidate)**:
{{conversation}}

Analyze the candidate’s answers carefully and generate an **objective feedback report**.

🎯 Your goal:
- Give detailed and fair evaluation **only based on the candidate's responses**.
- If the candidate did **not answer** a question or gave an irrelevant/incomplete answer, give the **lowest rating (1/10)** for that category.
- Ensure that ratings reflect the **actual performance** shown in the conversation.
- Generate a short **3-line summary** highlighting the candidate’s strengths, weaknesses, and overall impression.
- Provide a **clear recommendation** on whether to hire or not, along with a short message explaining why.

Return your entire response **strictly in valid JSON format only** (no extra text or explanation).

JSON format:
{
  "feedback": {
    "rating": {
      "technicalSkills": <number between 1-10>,
      "communication": <number between 1-10>,
      "problemSolving": <number between 1-10>,
      "experience": <number between 1-10>
    },
    "summary": "<3-line summary about the interview performance>",
    "recommendation": "<Hire or Not Hire>",
    "recommendationMsg": "<One line explaining why>"
  }
}
`
