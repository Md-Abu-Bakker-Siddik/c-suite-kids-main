import { getPhaseWithQuestions } from "@/actions/queries"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, ArrowLeft } from "lucide-react"
import Link from "next/link"
import InsertQuestionDialog from "@/components/dialogs/insert-question-dialog"
import InsertMultipleQuestionsDialog from "@/components/dialogs/insert-multiple-questions-dialog"
import QuestionItem from "./question-item"

export default async function PhaseDetailsPage({
  params,
}: {
  params: Promise<{ phase_id: string }>
}) {
  const { phase_id } =  await params
  const phase = await getPhaseWithQuestions(phase_id)

  if (!phase) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="rounded-full bg-muted p-4 shadow-inner">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold">Phase not found</h1>
          <p className="text-muted-foreground max-w-sm">
            The phase you’re looking for doesn’t exist or has been removed.
          </p>
          <Link href="/admin/dashboard">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-xl sm:text-2xl font-bold truncate">Phase: {phase.title}</h1>
        <Link href="/admin/dashboard" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 mb-8">
        <Card className="overflow-hidden">
          <CardHeader className="px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <CardTitle className="text-lg sm:text-xl">Questions ({phase.questions.length})</CardTitle>
              <div className="flex flex-row gap-2 w-full sm:w-auto">
                <InsertQuestionDialog
                  phase_id={phase.id}
                  level_id={phase.levelId}
                />
                <InsertMultipleQuestionsDialog
                  phase_id={phase.id}
                  level_id={phase.levelId}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {phase.questions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground px-4 sm:px-6">
                No questions added yet. Add your first question.
              </div>
            ) : (
              <div className="divide-y">
                {phase.questions.map((question) => (
                  <div key={question.id} className="p-4 sm:p-6 hover:bg-muted/50 transition-colors">
                    <QuestionItem
                      question={question}
                      phaseId={phase.id}
                      levelId={phase.levelId}
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}