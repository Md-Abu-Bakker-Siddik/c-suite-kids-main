"use client"

import { deleteQuestionAction, updateQuestionAction } from "@/actions/mutations"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Edit, Trash2, X } from "lucide-react"
import { useAction } from "next-safe-action/hooks"
import { useState } from "react"
import { toast } from "sonner"
import { Question, AnswerOption } from "@prisma/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

type QuestionWithOptions = Question & {
  options: AnswerOption[]
}

export default function QuestionItem({ 
  question, 
  phaseId,
  levelId
}: { 
  question: QuestionWithOptions,
  phaseId: string,
  levelId: string
}) {
  return (
    <Card className="border border-muted">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-medium">{question.question}</h3>
          <div className="flex gap-2">
            <DeleteQuestionButton questionId={question.id} />
            <EditQuestionButton 
              question={question} 
              phaseId={phaseId}
              levelId={levelId}
            />
          </div>
        </div>
        <div className="space-y-2">
          {question.options.map((option) => (
            <div key={option.id} className="flex items-center gap-2">
              <Checkbox checked={option.isCorrect} disabled />
              <span className={option.isCorrect ? "font-medium" : ""}>
                {option.text}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function DeleteQuestionButton({ questionId }: { questionId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const { execute: deleteQuestion, isExecuting } = useAction(deleteQuestionAction, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success("Question deleted successfully")
        // Refresh the page to show updated data
        window.location.reload()
      } else {
        toast.error(result.data?.message || "Failed to delete question")
      }
      setIsOpen(false)
    },
    onError: () => {
      toast.error("An error occurred while deleting the question")
      setIsOpen(false)
    }
  })

  const handleDelete = async () => {
    await deleteQuestion({ question_id: questionId })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Question</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p>Are you sure you want to delete this question? This action cannot be undone.</p>
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isExecuting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDelete}
              disabled={isExecuting}
            >
              {isExecuting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function EditQuestionButton({ 
  question,
  phaseId,
  levelId
}: { 
  question: QuestionWithOptions,
  phaseId: string,
  levelId: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [questionText, setQuestionText] = useState(question.question)
  const [options, setOptions] = useState<Array<{ id?: string, text: string, isCorrect: boolean }>>(
    question.options.map(opt => ({
      id: opt.id,
      text: opt.text,
      isCorrect: opt.isCorrect
    }))
  )

  const { execute: updateQuestion, isExecuting } = useAction(updateQuestionAction, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success("Question updated successfully")
        setIsOpen(false)
        // Refresh the page to show updated data
        window.location.reload()
      } else {
        toast.error(result.data?.message || "Failed to update question")
      }
    },
    onError: () => {
      toast.error("An error occurred while updating the question")
    }
  })

  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const newOptions = [...options]
    
    if (field === 'isCorrect' && value === true) {
      // If marking an option as correct, set all others to incorrect
      newOptions.forEach((opt, i) => {
        newOptions[i] = { ...opt, isCorrect: i === index }
      })
    } else {
      // For other changes, just update the specific field
      newOptions[index] = { ...newOptions[index], [field]: value }
    }
    
    setOptions(newOptions)
  }

  const addOption = () => {
    setOptions([...options, { text: '', isCorrect: false }])
  }

  const removeOption = (index: number) => {
    const newOptions = [...options]
    newOptions.splice(index, 1)
    setOptions(newOptions)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate at least 2 options
    if (options.length < 2) {
      toast.error("Please add at least 2 options")
      return
    }

    // Validate at least one correct answer
    if (!options.some(opt => opt.isCorrect)) {
      toast.error("Please mark at least one option as correct")
      return
    }

    // Validate all options have text
    if (options.some(opt => !opt.text.trim())) {
      toast.error("All options must have text")
      return
    }

    updateQuestion({
      question_id: question.id,
      question: questionText,
      options,
      phase_id: phaseId,
      level_id: levelId
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Edit className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Question</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="question">Question</Label>
            <Input
              id="question"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter your question"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label>Options</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={addOption}
              >
                Add Option
              </Button>
            </div>
            
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Checkbox
                    id={`correct-${index}`}
                    checked={option.isCorrect}
                    onCheckedChange={(checked) => 
                      handleOptionChange(index, 'isCorrect', checked as boolean)
                    }
                  />
                  <Input
                    value={option.text}
                    onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    required
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 2}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isExecuting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isExecuting}>
              {isExecuting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}