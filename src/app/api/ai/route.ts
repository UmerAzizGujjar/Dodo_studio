import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mark route as dynamic to prevent static export generation errors
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clients, projects, payments, message, chatHistory, type, apiKey: clientApiKey } = body;

    // Resolve Gemini Key: Client-provided headers/body OR server-side env variable
    const apiKey = clientApiKey || process.env.GEMINI_API_KEY;

    // Metric Aggregations for Prompt Context
    const totalClientsCount = clients?.length || 0;
    const totalProjectsCount = projects?.length || 0;
    const completedProjectsCount = projects?.filter((p: any) => p.status === 'done').length || 0;
    const pendingProjectsCount = projects?.filter((p: any) => p.status !== 'done').length || 0;
    
    const totalEarnings = projects
      ?.filter((p: any) => p.status === 'done')
      .reduce((sum: number, p: any) => sum + Number(p.price), 0) || 0;

    const totalUnpaid = payments
      ?.filter((pay: any) => pay.status === 'unpaid')
      .reduce((sum: number, pay: any) => sum + Number(pay.amount), 0) || 0;

    // Construct Context Prompt
    const contextText = `
You are the AI Business Advisor for "DOdo" (a SaaS platform for video editors/freelancers/agencies in Pakistan).
Here is the user's video editing business metrics data (in Pakistani Rupees - PKR):
- Total registered clients: ${totalClientsCount}
- Total project orders: ${totalProjectsCount}
- Completed projects: ${completedProjectsCount}
- Pending projects in queue: ${pendingProjectsCount}
- Total completed revenue earned: ₨${totalEarnings.toLocaleString('en-PK')}
- Total pending accounts receivable (unpaid invoices): ₨${totalUnpaid.toLocaleString('en-PK')}

Detailed Client list:
${JSON.stringify(clients?.map((c: any) => ({ name: c.name, company: c.company_name, status: c.status })))}

Detailed Project list:
${JSON.stringify(projects?.map((p: any) => ({ title: p.title, price: p.price, status: p.status, dueDate: p.due_date })))}
`;

    // 1. FALLBACK DEMO MODE (Simulated Gemini)
    if (!apiKey || apiKey === 'undefined' || apiKey.trim() === '') {
      // Simulate slow thinking
      await new Promise(resolve => setTimeout(resolve, 800));

      if (type === 'report') {
        const simulatedReport = `## 📊 DOdo Video Editing Agency Business Performance Report
*Connected via Demo Simulator. Configure your Gemini API Key in Settings to get live customized AI analysis.*

### 1. Executive Summary & Income Metrics
* **Total Completed Revenue:** **₨${totalEarnings.toLocaleString('en-PK')}** has been successfully collected from **${completedProjectsCount} completed projects**.
* **Pending Income:** There is currently **₨${totalUnpaid.toLocaleString('en-PK')}** in outstanding unpaid invoices.
* **Pipeline Health:** **${pendingProjectsCount} video projects** are currently in your pipeline (Pending, In Progress, or In Review).

### 2. Client & Account Analytics
* **Top Revenue Generator:** Based on project counts, you have a solid relationship with **Sarah Jenkins (Apex Media Corp)**.
* **Customer Retention:** You have **${totalClientsCount} clients** registered. Make sure to touch base with inactive accounts (like RETRO Ventures) to pitch follow-up video reels.

### 3. Workflow & Delivery Optimization
* **Bottleneck Warning:** You have **${projects.filter((p: any) => p.status === 'review').length} projects currently in Review**. Follow up with clients today to get approvals so you can clear those invoices.
* **Pricing Strategy:** Your average video project rate is **₨${totalProjectsCount > 0 ? Math.round(totalEarnings / totalProjectsCount) : 0}**. Consider raising rates by 15% for complex typography/motion graphics projects.

### 4. AI Strategic Recommendations
1. **Short-Form Video Batching:** Offer clients a "short-form reels package" (batch of 10-15 videos for a flat monthly retainer) to secure predictable monthly recurring revenue (MRR).
2. **Clear Pending Audits:** Focus on completing the **${projects.filter((p: any) => p.status === 'in_progress').length} In Progress projects** before taking on new client intakes.
3. **Invoice Automation:** Since you have **₨${totalUnpaid.toLocaleString('en-PK')} in unpaid bills**, offer a 5% discount for upfront payments to boost cash flow.`;

        return NextResponse.json({ result: simulatedReport, demo: true });
      } else {
        // Chatbot response simulation
        const lowerMsg = message.toLowerCase();
        let simulatedReply = `As your DOdo AI Advisor (Demo mode), I'm reviewing your business workspace. How can I help you scale your editing career?`;

        if (lowerMsg.includes('price') || lowerMsg.includes('charge') || lowerMsg.includes('rate')) {
          simulatedReply = `Based on your average project value of **₨${totalProjectsCount > 0 ? Math.round(totalEarnings / totalProjectsCount) : 0}**, I suggest introducing three tiers of editing services:
1. **Standard Reel Edit (₨5,000 - ₨10,000):** Basic splicing, subtitling, royalty-free audio.
2. **Premium Edit (₨20,000 - ₨40,000):** Custom sound design, color grading, multi-cam syncing.
3. **Cinematic Commercial (₨50,000+):** Full motion-graphics, 3D titles, voiceovers, custom assets.
This pricing strategy helps capture clients at different budget stages.`;
        } else if (lowerMsg.includes('client') || lowerMsg.includes('profitable')) {
          simulatedReply = `Analyzing your client directory, **Apex Media Corp** appears to be your anchor client.
To scale:
* Pitch them a monthly retainer (e.g. 4 videos/month for ₨1,50,000) instead of ad-hoc project billing.
* Ask for client referrals in the corporate marketing space to land similar high-ticket contracts.`;
        } else if (lowerMsg.includes('pending') || lowerMsg.includes('too many') || lowerMsg.includes('workload')) {
          simulatedReply = `You currently have **${pendingProjectsCount} pending projects**.
To reduce production stress:
1. Move items in "Review" to "Done" by sending a follow-up email asking for review notes.
2. Freeze new intakes for 7 days or charge a 25% "rush fee" for immediate starts.
3. Batch edit short-form videos in groups of 5 to exploit editing focus states.`;
        }

        return NextResponse.json({ result: simulatedReply, demo: true });
      }
    }

    // 2. REAL GEMINI INTEGRATION
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

    if (type === 'report') {
      const prompt = `
${contextText}

Generate a comprehensive, highly professional Business Analytics & Growth Report for this video editing business.
Structure the response beautifully using Markdown with these headings:
## 📊 DOdo Video Editing Agency Business Performance Report
### 1. Executive Summary & Income Metrics
### 2. Client & Account Analytics (Evaluate best clients and customer retention)
### 3. Workflow & Delivery Optimization (Critique project statuses, identify bottlenecks)
### 4. AI Strategic Recommendations (Actionable pricing improvement strategies, MRR bundles, cash flow tips)

Make the language extremely business-focused, encouraging, analytical, and professional.
`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return NextResponse.json({ result: response.text(), demo: false });
    } else {
      // Chat interaction prompt
      const historyText = chatHistory
        ? chatHistory.map((h: any) => `${h.role === 'user' ? 'User' : 'AI'}: ${h.content}`).join('\n')
        : '';
        
      const prompt = `
${contextText}

Conversation History:
${historyText}

User: ${message}
AI: (Respond as the DOdo AI Business Advisor. Keep the response concise, action-focused, and under 250 words. Do not use generic advice; tailor it directly to the metrics and projects provided above).
`;
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return NextResponse.json({ result: response.text(), demo: false });
    }

  } catch (error: any) {
    console.error('Error in AI Route:', error);
    return NextResponse.json(
      { error: error?.message || 'Server-side AI processing failed' },
      { status: 500 }
    );
  }
}
