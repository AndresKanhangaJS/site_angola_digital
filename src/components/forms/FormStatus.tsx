import type { FormState } from '@/lib/formSchemas'

export function FormStatus({ state }: { state: FormState }) {
  if (state.status === 'idle' || !state.message) return null
  return (
    <div
      role={state.status === 'error' ? 'alert' : 'status'}
      className={`p-5 font-medium ${state.status === 'success' ? 'bg-teal text-ground' : 'border-l-4 border-flame bg-[#3a1410] text-[#ffc2b6]'}`}
    >
      {state.message}
    </div>
  )
}
