import { useEffect, useState } from "react"
import { getPsycometricQuestions } from "../api/question/questionApi"
import Spinner from "./Spinner"

export default function PsycometricQuestionPopup({
  onClose,
  popUpData,
  selectedQuestionsList = [],
  sectionIndex,
  institute_id
}) {

  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState([])
  const [selected, setSelected] = useState([])
  const [traits, setTraits] = useState([])
  const [selectedTrait, setSelectedTrait] = useState("")

  // fetch questions on mount / institute change
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await getPsycometricQuestions(institute_id)

        const allQuestions = res.data || []
        setQuestions(allQuestions)

        // normalize selectedQuestionsList into IDs
        const selectedIds = selectedQuestionsList.map(sel =>
          typeof sel === "object" ? sel.id : sel
        )

        // hydrate selected with full objects from response
        const hydrated = allQuestions.filter(q => selectedIds.includes(q.id))
        setSelected(hydrated)

        // unique traits from all questions
        const allTraits = allQuestions.flatMap(q =>
          q.traits?.map(t => t.parameter) || []
        )
        setTraits([...new Set(allTraits)])
      } catch (error) {
        console.error("Error fetching psychometric questions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchQuestions()
  }, [])


  // available = questions not in selected
  const availableQuestions = questions.filter(
    q => !selected.some(sel => sel.id === q.id)
  )

  // filter available by trait
  const filteredQuestions = selectedTrait
    ? availableQuestions.filter(q =>
      q.traits?.some(t => t.parameter === selectedTrait)
    )
    : availableQuestions

  // add question
  const handleAdd = (question) => {
    if (!selected.find(q => q.id === question.id)) {
      setSelected(prev => [...prev, question])
    }
  }

  // remove question
  const handleRemove = (id) => {
    setSelected(prev => prev.filter(q => q.id !== id))
  }

  // close popup, return selected IDs
  const handleClose = () => {
    const selectedIds = selected.map(q => q.id)
    const questionsJson = {
      sectionIndex,
      questions: selectedIds
    }

    onClose(questionsJson, "psycometric")
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-50 h-screen w-screen p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-3">
        <h2 className="text-2xl font-bold text-gray-800">
          Select & Arrange Psychometric Questions
        </h2>
        <button
          onClick={handleClose}
          className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition"
        >
          Close
        </button>
      </div>

      {loading ? (
        <div className="flex flex-1 justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-1 gap-6 overflow-hidden">
          {/* Available Questions */}
          <div className="w-1/2 bg-white shadow rounded-xl p-4 flex flex-col border border-gray-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Available Questions
              </h3>
              <select
                value={selectedTrait}
                onChange={(e) => setSelectedTrait(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring focus:ring-indigo-200"
              >
                <option value="">All Traits</option>
                {traits.map((trait, idx) => (
                  <option key={idx} value={trait}>
                    {trait}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {filteredQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 border border-gray-200 rounded-lg flex justify-between items-start hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="text-sm text-gray-800 mb-2">{q.question_text}</p>
                    <div className="flex flex-wrap gap-2">
                      {q.traits?.map(t => (
                        <span
                          key={t.id || t.parameter}
                          className="px-2 py-1 text-xs rounded bg-indigo-50 text-indigo-600 border border-indigo-200"
                        >
                          {t.parameter}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleAdd(q)}
                    className="ml-3 px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              ))}
              {filteredQuestions.length === 0 && (
                <p className="text-gray-500 text-sm italic">
                  No questions available
                </p>
              )}
            </div>
          </div>

          {/* Selected Questions */}
          <div className="w-1/2 bg-white shadow rounded-xl p-4 flex flex-col border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Selected Questions
            </h3>
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {selected.length > 0 ? (
                selected.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 border border-gray-200 rounded-lg flex justify-between items-start bg-indigo-50"
                  >
                    <div>
                      <p className="text-sm text-gray-800 mb-2">{q.question_text}</p>
                      <div className="flex flex-wrap gap-2">
                        {q.traits?.map(t => (
                          <span
                            key={t.id || t.parameter}
                            className="px-2 py-1 text-xs rounded bg-white text-indigo-600 border border-indigo-200"
                          >
                            {t.parameter}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(q.id)}
                      className="ml-3 px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm italic">
                  No questions selected yet
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
