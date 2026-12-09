import React, { useState, useEffect } from 'react';
import MenuSidebar from '../../../components/MenuSidebar';
import Header from '../../../components/Header';
import { toast } from 'react-toastify';
import { VITE_BASE_URL } from '../../../config/configuration'; // Adjust the import based on your project structure
import RootLayout from '../../../components/RootLayout';
import { addNewExpertise, getAllExpertise } from '../../../api/expertise/expertiseApi';
import Spinner from "../../../components/Spinner"
import ErrorComponent from '../../../components/ErrorComponent';
const MAX_DEPTH = 4;

const AllExpertise = () => {
  const [isSubmitting, setIssubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [treeData, setTreeData] = useState([]);
  const [collapsedNodeIds, setCollapsedNodeIds] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility
  const [modalTitle, setModalTitle] = useState('');
  const [currentNode, setCurrentNode] = useState(null); // For editing node
  const [nodeName, setNodeName] = useState(''); // Node name for input
  const [newNodeLevel, setNewNodeLevel] = useState(1); // add this to hold the level
  const [error, setError] = useState("");
  // Fetch levels function
  const fetchExpertises = async () => {
    const token = localStorage.getItem('access_token');
    setLoading(true);

    try {
      const response = await getAllExpertise();

      const data = response;
      if (!response.success) {
        throw new Error(data?.message || 'Failed to fetch levels');
      }

      if (Array.isArray(data.data.tree)) {
        const addIds = (nodes) =>
          nodes.map(node => ({
            ...node,
            id: node.id || Date.now() + Math.random(),
            subexpertises: node.subexpertises ? addIds(node.subexpertises) : []
          }));

        const treeWithIds = addIds(data.data.tree);
        setTreeData(treeWithIds);
      } else {
        throw new Error('Invalid data format: Expected an array of levels');
      }
    } catch (error) {
      toast.error(`Error fetching levels: ${error.message}`);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpertises();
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
      let payload = {
        expertises: [
          {
            name,
            level_no: newNodeLevel,
            parent_expertise_id: parentId,
          },
        ],
      }
      const response = await addNewExpertise(payload);


      if (!response.success) {
        throw new Error(response?.message || 'Failed to create level');
      }
      toast.success('Node created successfully');
      setIssubmitting(false);
      return response;  // Return the data after creation
    } catch (error) {
      console.log("Error creating node:", error);
      toast.error(`Error creating node: ${error.message}`);
      setIssubmitting(false);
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
      const response = await fetch(`${VITE_BASE_URL}/child-institute-users/update-expertise`, {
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
      console.log("Edit response data:", data);
      if (data.success === false) {
        throw new Error(data?.message || 'Failed to edit level');
      }

      toast.success('Node edited successfully');
      await fetchExpertises(); // Refresh the tree data after editing
      setIssubmitting(false);
      return data;
    } catch (error) {
      console.log("Error editing node:", error);
      toast.error(`Error editing node: ${error.message}`);
      setIssubmitting(false);
    }
  };

  const addNode = (parentNode = null) => {
    console.log('Adding node under parent:', parentNode);
    setModalTitle('Add Node');
    setNodeName('');
    setCurrentNode(parentNode);

    const getParentCount = (node) => {
      console.log("getParentCount called with node:", node);
      return node.expertise + 1;
    };
    const parentCount = parentNode ? getParentCount(parentNode) : 1;
    setNewNodeLevel(parentCount);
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
    fetchExpertises(); // Re-fetch the levels after adding or editing a node
    setIsModalOpen(false); // Close modal after saving
  };

  const renderTree = (nodes, depth = 1) => {
    return (
      <ul className="ml-4 mt-2 border-l border-gray-300 pl-4">
        {nodes.map(node => {
          // console.log("checking node :", node);
          const isCollapsed = collapsedNodeIds.includes(node.id);
          const hasChildren = node.subexpertises && node.subexpertises.length > 0;

          return (
            <li key={node.id} className="mb-2">
              <div className="flex items-center gap-2">
                {hasChildren && (
                  <button
                    onClick={() => toggleCollapse(node.id)}
                    className="text-xs"
                  >
                    {isCollapsed ? '▶️' : '🔽'}
                  </button>
                )}

                <span className="font-medium">{node.name}</span>

                <button
                  onClick={() => editNodeName(node)}
                  className="text-sm px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                >
                  Edit
                </button>

                {depth < MAX_DEPTH && (
                  <button
                    onClick={() => {
                      // console.log('Adding sublevel to node:', node);
                      addNode(node, depth + 1)
                    }
                    }
                    className="text-sm px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    + Sublevel
                  </button>
                )}
              </div>

              {!isCollapsed && hasChildren && renderTree(node.subexpertises, depth + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <RootLayout title="Expertise Management">
      {
        error ? <ErrorComponent message={error} />
          :
          <>
            <div className="flex items-center gap-4 mb-4">
              <button
                onClick={() => addNode(null, 1)}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                + Root Level
              </button>
            </div>

            {loading ? (
              <Spinner />
            ) : (
              <div>{renderTree(treeData)}</div>
            )}

            {/* Modal for Add and Edit */}
            {isModalOpen && (
              <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center">
                <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                  <h2 className="text-xl font-semibold">{modalTitle}</h2>
                  <input
                    type="text"
                    value={nodeName}
                    onChange={(e) => setNodeName(e.target.value)}
                    className="mt-4 p-2 w-full border border-gray-300 rounded"
                  />
                  <div className="mt-4 flex justify-end gap-4">
                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className={`px-4 py-2 rounded text-white transition 
    ${isSubmitting ? 'bg-gray-400 cursor-not-allowed pointer-events-none' : 'bg-blue-600 hover:bg-blue-700'}
  `}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            )}</>
      }

    </RootLayout>
  );
};

export default AllExpertise;
