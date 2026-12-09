// import { useState, useEffect } from 'react';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import RootLayout from '../../../components/RootLayout';
// import ErrorComponent from '../../../components/ErrorComponent';
// import { MdOutlineEdit } from "react-icons/md";
// import { FiTrash2 } from "react-icons/fi";
// import { deleteLevel } from '../../../api/level/levelApi';
// import { ClipLoader } from 'react-spinners';
// import Swal from 'sweetalert2';
// import { createRuleSet, getDifficulties } from '../../../api/question/questionApi';
// const MAX_DEPTH = 4;

// const LevelManagement = () => {
//   const [isSubmitting, setIssubmitting] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [treeData, setTreeData] = useState([]);
//   const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [modalTitle, setModalTitle] = useState('');
//   const [currentNode, setCurrentNode] = useState(null);
//   const [nodeName, setNodeName] = useState('');
//   const [newNodeLevel, setNewNodeLevel] = useState(1);
//   const [error, setError] = useState("");
//   const [deleteLoading, setDeleteLoading] = useState(false);

//   // Fetch levels function
//   const fetchLevels = async () => {
//     const token = localStorage.getItem('access_token');
//     setLoading(true);

//     try {

//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();
//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to fetch levels');
//       }

//       if (Array.isArray(data.data.tree)) {
//         const addIds = (nodes) =>
//           nodes.map(node => ({
//             ...node,
//             id: node.id || Date.now() + Math.random(),
//             sublevels: node.sublevels ? addIds(node.sublevels) : []
//           }));

//         const treeWithIds = addIds(data.data.tree);
//         setTreeData(treeWithIds);
//       } else {
//         throw new Error('Invalid data format: Expected an array of levels');
//       }
//     } catch (error) {
//       console.log("erorr is asdasd ", error)
//       setError(error?.message)
//       toast.error(`Error fetching levels: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchLevels();
//   }, []);

//   const toggleCollapse = (id) => {
//     setCollapsedNodeIds(prev =>
//       prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
//     );
//   };

//   const createNodeApi = async (parentId, name, newNodeLevel) => {
//     console.log('Creating node with name:', name, 'and parentId:', parentId, 'and level:', newNodeLevel);
//     const token = localStorage.getItem('access_token');
//     try {
//       const instituteId = JSON.parse(localStorage.getItem('userData'))?.institute_id || 19;
//       setIssubmitting(true);
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/create-level`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           institute_id: instituteId,
//           levels: [
//             {
//               name,
//               level_no: newNodeLevel,
//               parent_level_id: parentId,
//             },
//           ],
//         }),
//       });

//       const data = await response.json();
//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to create level');
//       }
//       toast.success('Node created successfully');
//       setIssubmitting(false);
//       return data;  // Return the data after creation
//     } catch (error) {

//       toast.error(`Error creating node: ${error.message}`);
//       setIssubmitting(false);
//     }
//   };


//   const deleteNodeApi = async (id) => {
//     try {
//       const result = await Swal.fire({
//         title: 'Are you sure?',
//         text: "You won't be able to revert this!",
//         icon: 'warning',
//         showCancelButton: true,
//         confirmButtonColor: '#3085d6',
//         cancelButtonColor: '#d33',
//         confirmButtonText: 'Yes, delete it!',
//         cancelButtonText: 'Cancel'
//       });

//       if (result.isConfirmed) {
//         setDeleteLoading(id);
//         const response = await deleteLevel(id);
//         console.log(response)
//         setDeleteLoading(false);

//         if (response.success) {
//           Swal.fire('Deleted!', 'Node deleted successfully.', 'success');
//           fetchLevels(); // Refresh the tree after deletion
//         } else {
//           Swal.fire('Failed', 'Failed to delete node.', 'error');
//         }
//       }
//     } catch (err) {
//       setDeleteLoading(false);
//       console.error("Error deleting node:", err);
//       Swal.fire('Error', `Error deleting node: ${err.message}`, 'error');
//     }
//   };

//   const editNodeApi = async (id, name) => {
//     const token = localStorage.getItem('access_token');

//     if (!id || !name) {
//       console.error('Invalid input data for edit operation');
//       return;
//     }

//     try {
//       setIssubmitting(true);
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/edit-level`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           id,
//           name,
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to edit level');
//       }

//       toast.success('Node edited successfully');
//       setIssubmitting(false);
//       return data;
//     } catch (error) {
//       toast.error(`Error editing node: ${error.message}`);
//       setIssubmitting(false);
//     }
//   };

//   const addNode = (parentNode = null) => {
//     setModalTitle('Add Node');
//     setNodeName('');
//     setCurrentNode(parentNode);

//     const getParentCount = (node) => {
//       return node.level + 1; // Assuming level is a property of the node
//     };
//     const parentCount = parentNode ? getParentCount(parentNode) : 1;
//     setNewNodeLevel(parentCount);
//     // console.log('Initial parent count for the node:', parentCount);
//     setIsModalOpen(true);
//   };


//   const editNodeName = (targetNode) => {
//     setModalTitle('Edit Node');
//     setNodeName(targetNode.name);
//     setCurrentNode(targetNode);
//     setIsModalOpen(true);
//   };

//   const handleSave = async () => {
//     const { name } = nodeName.trim();
//     if (modalTitle === 'Add Node') {
//       await createNodeApi(currentNode?.id || 0, nodeName, newNodeLevel);
//     } else if (modalTitle === 'Edit Node' && currentNode) {
//       await editNodeApi(currentNode.id, nodeName);
//     }
//     fetchLevels(); // Re-fetch the levels after adding or editing a node
//     setIsModalOpen(false); // Close modal after saving
//   };

//   const renderTree = (nodes, depth = 1) => {
//     return (
//       <ul className="ml-4 mt-2 border-l border-gray-300 pl-4">
//         {nodes.map(node => {
//           const isCollapsed = collapsedNodeIds.includes(node.id);
//           const hasChildren = node.sublevels && node.sublevels.length > 0;

//           return (
//             <li key={node.id} className="mb-2">
//               <div className="flex items-center gap-2">
//                 {hasChildren && (
//                   <button
//                     onClick={() => toggleCollapse(node.id)}
//                     className="text-xs"
//                   >
//                     {isCollapsed ? '▶️' : '🔽'}
//                   </button>
//                 )}

//                 <span className="font-medium">{node.name}</span>
//                 <button
//                   onClick={() => editNodeName(node)}
//                   className="text-sm px-2 py-1 cursor-pointer bg-yellow-100 text-yellow-600 border border-yellow-600 rounded hover:bg-yellow-200"
//                 >
//                   <MdOutlineEdit size={16} />
//                 </button>
//                 <button
//                   onClick={() => deleteNodeApi(node?.id)}
//                   className="text-sm px-2 py-1 w-[34px] h-[26px] cursor-pointer bg-red-100 text-red-600 border border-red-600 rounded hover:bg-red-200"
//                 >
//                   {
//                     deleteLoading == node.id ? <ClipLoader size={13

//                     } color={"#ff0000"} /> : <FiTrash2 size={16} />
//                   }

//                 </button>

//                 {depth < MAX_DEPTH && (
//                   <button
//                     onClick={() => addNode(node, depth + 1)}
//                     className="text-sm px-2 py-1 cursor-pointer bg-blue-500 text-white rounded hover:bg-blue-600"
//                   >
//                     + Sublevel
//                   </button>
//                 )}
//               </div>

//               {!isCollapsed && hasChildren && renderTree(node.sublevels, depth + 1)}
//             </li>
//           );
//         })}
//       </ul>
//     );
//   };

//   return (
//     <RootLayout title="Level Management">
//       {
//         error ? <ErrorComponent message={error} />
//           :
//           <><div className="flex items-center gap-4 mb-4">
//             <button
//               onClick={() => addNode(null, 1)}
//               className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer"
//             >
//               + Root Level
//             </button>
//           </div>

//             {loading ? (
//               <p>Loading levels...</p>
//             ) : (
//               <div>{renderTree(treeData)}</div>
//             )}

//             {/* Modal for Add and Edit */}
//             {isModalOpen && (
//               <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center">
//                 <div className="bg-white p-6 rounded-lg shadow-lg w-96">
//                   <h2 className="text-xl font-semibold">{modalTitle}</h2>
//                   <input
//                     type="text"
//                     value={nodeName}
//                     onChange={(e) => setNodeName(e.target.value)}
//                     className="mt-4 p-2 w-full border border-gray-300 rounded"
//                   />
//                   <div className="mt-4 flex justify-end gap-4">
//                     <button
//                       onClick={() => setIsModalOpen(false)}
//                       className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       onClick={handleSave}
//                       className={`px-4 py-2 rounded text-white transition 
//     ${isSubmitting ? 'bg-gray-400 cursor-not-allowed pointer-events-none' : 'bg-blue-600 hover:bg-blue-700'}
//   `}
//                       disabled={isSubmitting}
//                     >
//                       {isSubmitting ? 'Saving...' : 'Save'}
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             )}</>
//       }
//     </RootLayout>
//   );
// };

// export default LevelManagement;

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { VITE_BASE_URL } from '../../../config/configuration';
import RootLayout from '../../../components/RootLayout';
import ErrorComponent from '../../../components/ErrorComponent';
import { MdOutlineEdit } from "react-icons/md";
import { FiTrash2, FiChevronRight, FiPlus } from "react-icons/fi";
import { deleteLevel } from '../../../api/level/levelApi';
import { ClipLoader } from 'react-spinners';
import Swal from 'sweetalert2';
import { motion, AnimatePresence } from 'framer-motion';
import { createRuleSet, getDifficulties } from '../../../api/question/questionApi';
const MAX_DEPTH = 4;

const LEVEL_STYLES = [
  {
    bg: 'bg-indigo-50/70',
    border: 'border-indigo-200',
    text: 'text-indigo-900',
    badge: 'bg-indigo-600 text-white',
    ring: 'hover:ring-indigo-300',
  },
  {
    bg: 'bg-sky-50/70',
    border: 'border-sky-200',
    text: 'text-sky-900',
    badge: 'bg-sky-600 text-white',
    ring: 'hover:ring-sky-300',
  },
  {
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200',
    text: 'text-emerald-900',
    badge: 'bg-emerald-600 text-white',
    ring: 'hover:ring-emerald-300',
  },
  {
    bg: 'bg-amber-50/70',
    border: 'border-amber-200',
    text: 'text-amber-900',
    badge: 'bg-amber-600 text-white',
    ring: 'hover:ring-amber-300',
  },
];

const getLevelStyle = (depth) => LEVEL_STYLES[(depth - 1) % LEVEL_STYLES.length];

const LevelManagement = () => {
  const [isSubmitting, setIssubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [treeData, setTreeData] = useState([]);
  const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [currentNode, setCurrentNode] = useState(null);
  const [nodeName, setNodeName] = useState('');
  const [newNodeLevel, setNewNodeLevel] = useState(1);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Collect all node ids that have children, so we can default-collapse them
  const collectParentIds = (nodes, acc) => {
    nodes.forEach((node) => {
      if (node.sublevels && node.sublevels.length > 0) {
        acc.push(node.id);
        collectParentIds(node.sublevels, acc);
      }
    });
    return acc;
  };

  // Fetch levels function
  const fetchLevels = async () => {
    const token = localStorage.getItem('access_token');
    setLoading(true);

    try {

      const response = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'Failed to fetch levels');
      }

      if (Array.isArray(data.data.tree)) {
        const addIds = (nodes) =>
          nodes.map(node => ({
            ...node,
            id: node.id || Date.now() + Math.random(),
            sublevels: node.sublevels ? addIds(node.sublevels) : []
          }));

        const treeWithIds = addIds(data.data.tree);
        setTreeData(treeWithIds);

        // Default every menu (every node with children) to collapsed
        const allParentIds = collectParentIds(treeWithIds, []);
        setCollapsedNodeIds(allParentIds);
      } else {
        throw new Error('Invalid data format: Expected an array of levels');
      }
    } catch (error) {

      setError(error?.message)
      toast.error(`Error fetching levels: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const toggleCollapse = (id) => {
    setCollapsedNodeIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const createNodeApi = async (parentId, name, newNodeLevel) => {
    console.log('Creating node with name:', name, 'and parentId:', parentId, 'and level:', newNodeLevel);
    const token = localStorage.getItem('access_token');
    try {
      const instituteId = JSON.parse(localStorage.getItem('userData'))?.institute_id || 19;
      setIssubmitting(true);
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/create-level`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          institute_id: instituteId,
          levels: [
            {
              name,
              level_no: newNodeLevel,
              parent_level_id: parentId,
            },
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'Failed to create level');
      }
      toast.success('Node created successfully');
      setIssubmitting(false);
      return data;  // Return the data after creation
    } catch (error) {

      toast.error(`Error creating node: ${error.message}`);
      setIssubmitting(false);
    }
  };


  const deleteNodeApi = async (id) => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        setDeleteLoading(id);
        const response = await deleteLevel(id);
        console.log(response)
        setDeleteLoading(false);

        if (response.success) {
          Swal.fire('Deleted!', 'Node deleted successfully.', 'success');
          fetchLevels(); // Refresh the tree after deletion
        } else {
          Swal.fire('Failed', 'Failed to delete node.', 'error');
        }
      }
    } catch (err) {
      setDeleteLoading(false);
      console.error("Error deleting node:", err);
      Swal.fire('Error', `Error deleting node: ${err.message}`, 'error');
    }
  };

  const editNodeApi = async (id, name) => {
    const token = localStorage.getItem('access_token');

    if (!id || !name) {
      console.error('Invalid input data for edit operation');
      return;
    }

    try {
      setIssubmitting(true);
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/edit-level`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          id,
          name,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to edit level');
      }

      toast.success('Node edited successfully');
      setIssubmitting(false);
      return data;
    } catch (error) {
      toast.error(`Error editing node: ${error.message}`);
      setIssubmitting(false);
    }
  };

  const addNode = (parentNode = null) => {
    setModalTitle('Add Node');
    setNodeName('');
    setCurrentNode(parentNode);

    const getParentCount = (node) => {
      return node.level + 1; // Assuming level is a property of the node
    };
    const parentCount = parentNode ? getParentCount(parentNode) : 1;
    setNewNodeLevel(parentCount);
    // console.log('Initial parent count for the node:', parentCount);
    setIsModalOpen(true);
  };


  const editNodeName = (targetNode) => {
    setModalTitle('Edit Node');
    setNodeName(targetNode.name);
    setCurrentNode(targetNode);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    const { name } = nodeName.trim();
    if (modalTitle === 'Add Node') {
      await createNodeApi(currentNode?.id || 0, nodeName, newNodeLevel);
    } else if (modalTitle === 'Edit Node' && currentNode) {
      await editNodeApi(currentNode.id, nodeName);
    }
    fetchLevels(); // Re-fetch the levels after adding or editing a node
    setIsModalOpen(false); // Close modal after saving
  };

  const renderTree = (nodes, depth = 1) => {
    const style = getLevelStyle(depth);

    return (
      <ul className={`${depth === 1 ? '' : 'ml-5 mt-2 border-l-2 border-dashed border-slate-200 pl-4'}`}>
        {nodes.map(node => {
          const isCollapsed = collapsedNodeIds.includes(node.id);
          const hasChildren = node.sublevels && node.sublevels.length > 0;

          return (
            <li key={node.id} className="mb-2.5">
              <div
                className={`flex items-center gap-2 rounded-xl border ${style.border} ${style.bg} px-3 py-2 shadow-sm transition-all duration-200 ring-1 ring-transparent ${style.ring} hover:shadow-md`}
              >
                {hasChildren ? (
                  <button
                    onClick={() => toggleCollapse(node.id)}
                    className="flex items-center justify-center w-6 h-6 rounded-md text-slate-500 hover:bg-white/70 hover:text-slate-700 transition-colors cursor-pointer flex-shrink-0"
                    aria-label={isCollapsed ? 'Expand' : 'Collapse'}
                  >
                    <motion.span
                      animate={{ rotate: isCollapsed ? 0 : 90 }}
                      transition={{ duration: 0.2, ease: 'easeInOut' }}
                      className="flex items-center justify-center"
                    >
                      <FiChevronRight size={15} />
                    </motion.span>
                  </button>
                ) : (
                  <span className="w-6 h-6 flex-shrink-0" />
                )}

                <span
                  className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full flex-shrink-0 ${style.badge}`}
                >
                  L{depth}
                </span>

                <span className={`font-medium text-sm ${style.text} truncate flex-1`} title={node.name}>
                  {node.name}
                </span>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={() => editNodeName(node)}
                    className="text-xs px-2 py-1.5 cursor-pointer bg-white text-yellow-600 border border-yellow-300 rounded-md hover:bg-yellow-50 transition-colors flex items-center justify-center"
                    aria-label="Edit"
                  >
                    <MdOutlineEdit size={15} />
                  </button>
                  <button
                    onClick={() => deleteNodeApi(node?.id)}
                    className="text-xs px-2 py-1.5 w-[34px] h-[30px] cursor-pointer bg-white text-red-600 border border-red-300 rounded-md hover:bg-red-50 transition-colors flex items-center justify-center"
                    aria-label="Delete"
                  >
                    {
                      deleteLoading == node.id ? <ClipLoader size={13} color={"#ff0000"} /> : <FiTrash2 size={15} />
                    }
                  </button>

                  {depth < MAX_DEPTH && (
                    <button
                      onClick={() => addNode(node, depth + 1)}
                      className="text-xs px-2.5 py-1.5 cursor-pointer bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors flex items-center gap-1"
                    >
                      <FiPlus size={13} /> Sublevel
                    </button>
                  )}
                </div>
              </div>

              <AnimatePresence initial={false}>
                {!isCollapsed && hasChildren && (
                  <motion.div
                    key={`children-${node.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    style={{ overflow: 'hidden' }}
                  >
                    {renderTree(node.sublevels, depth + 1)}
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <RootLayout title="Level Management">
      {
        error ? <ErrorComponent message={error} />
          :
          <>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Level Hierarchy</h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage your institute's level structure, up to {MAX_DEPTH} levels deep.</p>
              </div>
              <button
                onClick={() => addNode(null, 1)}
                className="flex items-center gap-1.5 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer text-sm font-medium shadow-sm"
              >
                <FiPlus size={16} /> Root Level
              </button>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-3 mb-5 flex-wrap">
              {LEVEL_STYLES.map((s, idx) => (
                <span
                  key={idx}
                  className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border ${s.border} ${s.bg} ${s.text}`}
                >
                  <span className={`w-2 h-2 rounded-full ${s.badge}`} />
                  Level {idx + 1}
                </span>
              ))}
            </div>

            {loading ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm py-6">
                <ClipLoader size={16} color="#475569" />
                Loading levels...
              </div>
            ) : treeData.length > 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                {renderTree(treeData)}
              </div>
            ) : (
              <div className="text-center text-slate-400 text-sm py-10 border border-dashed border-slate-200 rounded-2xl">
                No levels created yet. Start by adding a Root Level.
              </div>
            )}

            {/* Modal for Add and Edit */}
            <AnimatePresence>
              {isModalOpen && (
                <motion.div
                  className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <motion.div
                    className="bg-white p-6 rounded-2xl shadow-xl w-96"
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  >
                    <h2 className="text-lg font-semibold text-slate-800">{modalTitle}</h2>
                    <input
                      type="text"
                      value={nodeName}
                      onChange={(e) => setNodeName(e.target.value)}
                      className="mt-4 p-2.5 w-full border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter level name"
                    />
                    <div className="mt-5 flex justify-end gap-3">
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSave}
                        className={`px-4 py-2 rounded-lg text-white text-sm font-medium transition-colors 
    ${isSubmitting ? 'bg-slate-400 cursor-not-allowed pointer-events-none' : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'}
  `}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
      }
    </RootLayout>
  );
};

export default LevelManagement;