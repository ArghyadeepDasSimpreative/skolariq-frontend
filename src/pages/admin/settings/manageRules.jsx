import React, { useEffect, useState } from 'react';
import RootLayout from '../../../components/RootLayout';
import { fetchAllRules } from '../../../api/manageRules/manageRulesApi';
import { FaRegEdit } from 'react-icons/fa';
import { MdDelete } from "react-icons/md";
import TableStudent from '../../../components/TableStudent';
import { formatDateTime } from '../../../utils/formatDateTime';
import Button from '../../../components/Button'
import { FiPlusCircle } from 'react-icons/fi'

function ManageRules() {
  const [rules, setRules] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('A-Z');

  useEffect(() => {
    fetchAllRules()
      .then((res) => {
        setRules(res.data || []);
      })
      .catch((err) => {
        console.error('Error fetching rules:', err);
      });
  }, []);

  const handleEdit = (item) => {
    console.log('View Rule:', item);
  };

  const handleDelete = (item) => {
    console.log('View Report:', item);
  };

  const tableColumns = [
    { key: 'rule_name', label: 'Rule Name' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'updatedAt', label: 'Updated At' },
  ];

  const filterOptions = ['All']; // Add dynamic filters if needed

  const filteredRules = rules
    .filter((rule) =>
      selectedFilter === 'All' || rule.rule_name.includes(selectedFilter)
    )
    .filter((rule) =>
      rule.rule_name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) =>
      sortOrder === 'A-Z'
        ? a.rule_name.localeCompare(b.rule_name)
        : b.rule_name.localeCompare(a.rule_name)
    );

  return (
    <RootLayout title="All Rules">
      {/* Search + Filter + Sort UI */}
      <div className="flex items-center justify-between c-filter-sec mb-4">
                    <Button
                        type="button"
                        label="Add Rule"
                        variant="secondary"
                        icon={<FiPlusCircle size={24} />}
                        className='c-add-teacher-btn'
                        onClick={() => {
                            navigate('/admin/add-institute');
                        }}
                    />
        <div className="c-filter-area flex items-center gap-2">
          <input
            type="text"
            placeholder="Search rule name..."
            className="form-control w-[180px]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="form-control w-[130px]"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="A-Z">Sort A-Z</option>
            <option value="Z-A">Sort Z-A</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <TableStudent
        columns={tableColumns}
        data={filteredRules.map((rule) => ({
          ...rule,
          createdAt: formatDateTime(rule.createdAt),
          updatedAt: formatDateTime(rule.updatedAt),
        }))}
        onEdit={handleEdit}
        onView={handleDelete}
        actions={[
          { key: 'edit', label: 'Edit', icon: <FaRegEdit size={16} />, handler: handleEdit, tooltip: 'Edit Rule' },
          { key: 'delete', label: 'Delete', icon: <MdDelete size={18} />, handler: handleDelete, tooltip: 'Delete Rule' },
        ]}
      />
    </RootLayout>
  );
}

export default ManageRules;
