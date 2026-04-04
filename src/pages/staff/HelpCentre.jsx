import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronDown, HelpCircle } from 'lucide-react'
import Layout from '../../components/Layout'

const faqs = [
  {
    question: 'How do I add a note?',
    answer:
      'Tap the orange "+" button on the bottom navigation bar or go to the Notes section and tap "Add Note". Fill in the child\'s name, note type, and details, then tap "Save Note" to submit.',
  },
  {
    question: 'How do I report a concern?',
    answer:
      'Navigate to the Safeguarding section from the dashboard. Tap "Report Concern" and fill in the required details including the child involved, concern type, description, and severity level. Your concern will be reviewed by management.',
  },
  {
    question: 'How do I mark medication as given?',
    answer:
      'Go to your Tasks list and find the medication task for the relevant child. Tap the task to open it, then mark it as completed once the medication has been administered. Always double-check the dosage and timing before confirming.',
  },
  {
    question: 'Who do I contact in an emergency?',
    answer:
      'In an immediate emergency, call 999. For urgent safeguarding concerns, contact your designated safeguarding lead. For non-urgent matters, reach out to your shift supervisor or use the in-app messaging system to contact management.',
  },
  {
    question: 'How do I update my profile?',
    answer:
      'Go to the Account tab in the bottom navigation, then tap "Personal Information". You can update your full name and phone number. Your email address is managed by your administrator and cannot be changed directly.',
  },
]

function AccordionItem({ question, answer }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="bg-card rounded-[1.5rem] overflow-hidden"
      style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className="font-heading font-semibold text-sm text-text-primary pr-3">
          {question}
        </span>
        <ChevronDown
          size={18}
          className={`text-text-muted shrink-0 transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${
          open ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <p className="px-4 pb-4 text-xs text-text-secondary leading-relaxed">{answer}</p>
      </div>
    </div>
  )
}

export default function HelpCentre() {
  const navigate = useNavigate()

  return (
    <Layout role="staff">
      <div className="px-5 pt-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-2xl bg-card flex items-center justify-center"
            style={{ boxShadow: '0px 12px 32px rgba(25,28,30,0.06)' }}
          >
            <ArrowLeft size={20} className="text-text-primary" />
          </button>
          <h1 className="font-heading font-extrabold text-2xl text-text-primary">Help Centre</h1>
        </div>

        {/* Intro */}
        <div
          className="bg-primary/10 rounded-[1.5rem] p-5 flex items-center gap-4 mb-6"
        >
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
            <HelpCircle size={24} className="text-primary" />
          </div>
          <div>
            <p className="font-heading font-bold text-sm text-text-primary">
              Frequently Asked Questions
            </p>
            <p className="text-xs text-text-secondary mt-0.5">
              Find answers to common questions below.
            </p>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="flex flex-col gap-3 mb-6">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} question={faq.question} answer={faq.answer} />
          ))}
        </div>
      </div>
    </Layout>
  )
}
