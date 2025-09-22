import * as React from "react"
import { ToastActionElement, type ToastProps } from "@/components/ui/toast"

const TOAST_LIMIT = 3
const TOAST_REMOVE_DELAY = 1000

type ExtendedToastProps = ToastProps & {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
  variant?: "default" | "success" | "info" | "destructive"
  duration?: number
  progress?: number
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let count = 0
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type Action =
  | { type: typeof actionTypes.ADD_TOAST; toast: ExtendedToastProps }
  | { type: typeof actionTypes.UPDATE_TOAST; toast: Partial<ExtendedToastProps> }
  | { type: typeof actionTypes.DISMISS_TOAST; toastId?: ExtendedToastProps["id"] }
  | { type: typeof actionTypes.REMOVE_TOAST; toastId?: ExtendedToastProps["id"] }

interface State { toasts: ExtendedToastProps[] }

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) return
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({ type: "REMOVE_TOAST", toastId })
  }, TOAST_REMOVE_DELAY)
  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return { ...state, toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT) }
    case "UPDATE_TOAST":
      return { ...state, toasts: state.toasts.map(t => t.id === action.toast.id ? { ...t, ...action.toast } : t) }
    case "DISMISS_TOAST": {
      const { toastId } = action
      if (toastId) addToRemoveQueue(toastId)
      else state.toasts.forEach(t => addToRemoveQueue(t.id))
      return { ...state, toasts: state.toasts.map(t => (toastId ? t.id === toastId : true) ? { ...t, open: false } : t) }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) return { ...state, toasts: [] }
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.toastId) }
  }
}

const listeners: Array<(state: State) => void> = []
let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach(l => l(memoryState))
}

type PublicToast = Omit<ExtendedToastProps, "id">

function baseToast(props: PublicToast) {
  const id = genId()
  const update = (next: Partial<ExtendedToastProps>) => dispatch({ type: "UPDATE_TOAST", toast: { ...next, id } })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
    type: "ADD_TOAST",
    toast: {
      title: props.title,
      description: props.description,
      action: props.action,
      variant: props.variant ?? "default",
      duration: props.duration ?? 5000,
      progress: props.progress,
      id,
      open: true,
      onOpenChange: (open) => { if (!open) dismiss() },
    } as ExtendedToastProps,
  })

  return { id, dismiss, update }
}

function toast(props: PublicToast) { return baseToast(props) }
toast.success = (p: Omit<PublicToast, "variant">) => baseToast({ ...p, variant: "success" })
toast.info    = (p: Omit<PublicToast, "variant">) => baseToast({ ...p, variant: "info" })
toast.error   = (p: Omit<PublicToast, "variant">) => baseToast({ ...p, variant: "destructive" })

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)
  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [state])
  return { ...state, toast, dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }) }
}

export { useToast, toast }
