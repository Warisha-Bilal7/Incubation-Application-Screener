
def build_brief(application):
    evaluation = application.evaluation
    startup = application.input

    def format_list(items):
        if not items:
            return "- None identified."

        return "\n".join(f"- {item}" for item in items)

    brief = f"""# Interview Brief: {startup.startup_name}

## Startup Overview

**Startup:** {startup.startup_name}

**Description:** {startup.one_liner}

## AI Evaluation

**Overall Score:** {evaluation.overall_score}/100

**Priority:** {evaluation.priority.title()}

**Confidence:** {evaluation.confidence.title()}

## Riskiest Assumptions

{format_list(evaluation.riskiest_assumptions)}

## Suggested Interview Questions

{format_list(evaluation.interview_questions)}

## Red Flags

{format_list(evaluation.red_flags)}

## Missing Information

{format_list(evaluation.missing_info)}
"""

    return brief.strip()
