import z from "zod/v3";

// schema 
//auth
export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 3 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const signinSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid token"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});


//level 
export const levelFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});


//phase
export const InsertPhaseFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  duration: z.number().min(60, { message: "Duration must be at least 60 seconds" }),
  order: z.number().int().positive().optional(),
})

//question
export const InsertQuestionFormSchema = z.object({
  question: z.string().min(1, "Question is required"),
  options: z.array(
    z.object({
      text: z.string().min(1, "Option text is required"),
      isCorrect: z.boolean(),
    })
  ).min(2, "At least 2 options are required"),
})

//multiple questions
export const MultipleQuestionsFormSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string().min(1, "Question is required"),
      options: z.array(
        z.object({
          text: z.string().min(1, "Option text is required"),
          isCorrect: z.boolean(),
        })
      ).min(2, "At least 2 options are required"),
    })
  ).min(1, "At least 1 question is required"),
})

// values
//auth
export type SignupFormValues = z.infer<typeof signupSchema>
export type SigninFormValues = z.infer<typeof signinSchema>
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

//level
export type levelFormValues = z.infer<typeof levelFormSchema>

//phase
export type InsertPhaseFormValues = z.infer<typeof InsertPhaseFormSchema>

//question
export type InsertQuestionFormValues = z.infer<typeof InsertQuestionFormSchema>
export type MultipleQuestionsFormValues = z.infer<typeof MultipleQuestionsFormSchema>