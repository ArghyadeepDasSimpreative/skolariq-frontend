import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import RootLayout from "../../../../components/RootLayout"
import Spinner from "../../../../components/Spinner"
import PracticeQuestionDetails from "./PracticeQuestionDetails"
import CodeEditor from "../../../../components/CodeEditor"
import { BsPlay } from "react-icons/bs"
import OutputTerminal from "./OutputTerminal"
import { submitCodingPracticeSession } from "../../../../api/practice/practiceApi"
import { toast } from "react-toastify"
import { getCodingQuestionDetails } from "../../../../api/question/questionApi"

const PracticeChallengePage = () => {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [questionDetails, setQuestionDetails] = useState(null)
  const [codingText, setCodingText] = useState("")
  const [customInput, setCustomInput] = useState("")
  const [outputText, setOutputText] = useState("")
  const [outputLoading, setOutputLoading] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("")

  const fetchQuestion = async () => {
    try {
      setLoading(true)
      const res = await getCodingQuestionDetails(id)
      const data = res.data
      const testCases = []
      for (let i = 1; i <= 10; i++) {
        const testCase = data[`test_case${i}`]
        if (testCase) {
          try {
            const parsed = JSON.parse(testCase)
            if (parsed.input && parsed.expected_output) {
              testCases.push({ input: parsed.input, output: parsed.expected_output })
            }
          } catch {}
        }
      }
      const tagsArray = data.language ? data.language.toLowerCase().split(",").map((l) => l.trim()) : []
      console.log("tags array is ", tagsArray)
      let parsedTemplates = []
      try {
        parsedTemplates = JSON.parse(data.code_template)
      } catch {
        parsedTemplates = []
      }
      const templatesMap = {}
      parsedTemplates.forEach((t) => {
        templatesMap[t.language.toLowerCase()] = t.template
      })
      setQuestionDetails({
        name: data.question,
        details: data.description,
        difficulty: data.difficulty,
        inputType: data.inputType,
        tags: tagsArray,
        testCases: testCases.map((tc) => ({
          input: tc.input,
          expected_output: tc.output
        })),
        templates: templatesMap,
        code_template: data.code_template
      })
      const firstLang = tagsArray[0]?.toLowerCase() || ""
      setSelectedLanguage(firstLang)
      setCodingText(templatesMap[firstLang] || "")
    } catch (err) {
      toast.error("Failed to load question details")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) fetchQuestion()
  }, [id])

  const convertToNewlineSeparated = (input) => {
    try {
      if (Array.isArray(input)) return input.map(String).join("\n")
      const parsed = JSON.parse(input)
      if (Array.isArray(parsed)) return parsed.map(String).join("\n")
    } catch {}
    return String(input)
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .join("\n")
  }

  const handleRunCode = async () => {
    try {
      setOutputLoading(true)
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id
      const payload = {
        user_id: student_id,
        language: selectedLanguage,
        sourceCode: codingText,
        type: "input",
        input: convertToNewlineSeparated(customInput)
      }
      const response = await submitCodingPracticeSession(payload)
      if (response.success) setOutputText(response.data || "No output")
      else throw new Error(response.message)
    } catch (err) {
      toast.error("Error executing code: " + err.message)
      setOutputText(err.message || "Code execution error.")
    } finally {
      setOutputLoading(false)
    }
  }

  const handleRunAllTestCases = async () => {
    try {
      setOutputLoading(true)
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id
      const payload = {
        user_id: student_id,
        language: selectedLanguage,
        sourceCode: codingText,
        type: "testcases",
        testCases: questionDetails.testCases
      }
      const response = await submitCodingPracticeSession(payload)
      if (response.success) {
        const formattedOutput = Array.isArray(response.data)
          ? response.data
              .map((res, i) => {
                const tc = questionDetails.testCases[i]
                return `Test Case ${i + 1}:\nInput:\n${tc.input}\nExpected:\n${tc.expected_output}\nOutput:\n${
                  res.actualOutput || "No output"
                }\nResult: ${res.passed ? "✅ Passed" : "❌ Failed"}`
              })
              .join("\n-------------------\n")
          : "No test case output received."
        setOutputText(formattedOutput)
      } else throw new Error("Failed to run all test cases")
    } catch (err) {
      toast.error("Error running test cases: " + err.message)
      setOutputText("Test case execution error.")
    } finally {
      setOutputLoading(false)
    }
  }

  return (
    <RootLayout title={"Practice Challenges"}>
      {loading || !questionDetails ? (
        <div className="flex items-center justify-center h-[30vh]">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-row gap-0 bg-slate-900 p-4">
          <div className="w-1/5 h-full">
            <PracticeQuestionDetails questionDetails={questionDetails} />
          </div>
          <div className="w-1/2 h-full border border-slate-400 rounded-lg ml-3">
            <CodeEditor
              value={codingText}
              onChange={({ answer, language }) => {
                console.log("answer is ", answer, " and langugae is ", language)
                setCodingText(answer)
                setSelectedLanguage(language)
                // if (questionDetails.templates[language])
                //   setCodingText(questionDetails.templates[language])
              }}
              selectedLanguages={questionDetails.tags}
              activeLanguage={selectedLanguage}
              languageTemplates={questionDetails.code_template}
            />
          </div>
          <div className="w-2/5 h-full flex flex-col justify-between ml-3">
            <div className="flex flex-col mb-5">
              <div className="flex justify-start items-center gap-3 mb-3">
                <button
                  className={`bg-green-600 rounded-md text-white flex justify-center items-center p-2 transition-colors duration-300 ${
                    selectedLanguage ? "hover:bg-green-700 cursor-pointer" : "opacity-50 cursor-not-allowed"
                  }`}
                  onClick={handleRunCode}
                  disabled={!selectedLanguage}
                >
                  <BsPlay className="mr-2 text-lg" />
                  <span>Run Code</span>
                </button>
                <button
                  className={`bg-zinc-600 rounded-md text-white flex justify-center items-center p-2 transition-colors duration-300 ${
                    selectedLanguage ? "hover:bg-zinc-700 cursor-pointer" : "opacity-50 cursor-not-allowed"
                  }`}
                  onClick={handleRunAllTestCases}
                  disabled={!selectedLanguage}
                >
                  <BsPlay className="mr-2 text-lg" />
                  <span>Run All Test Cases</span>
                </button>
              </div>
              <textarea
                placeholder={
                  questionDetails.inputType?.toLowerCase() === "integer[]"
                    ? "Enter input values separated by space (e.g. 2 3)"
                    : "Enter input here"
                }
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded bg-white text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
            </div>
            <OutputTerminal output={outputText} loading={outputLoading} />
          </div>
        </div>
      )}
    </RootLayout>
  )
}

export default PracticeChallengePage
