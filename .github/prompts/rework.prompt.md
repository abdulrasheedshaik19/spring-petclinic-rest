---
description: Send feedback on a rejected artifact to the agent that owns it
agent: orchestrator
---
Rework request for story ${input:story:story-1}, step ${input:step:1-8}.
Feedback: ${input:feedback}
Send this feedback only to the agent that owns that step. It must apply the change, log the feedback under "## Feedback", and bump Revision. Do not involve other agents.