import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button';
import CustomSelect from '../../../components/Select';
import { adminLinkSubscriptionToExam } from '../../../api/exam/examApi';
import { toast } from 'react-toastify';

export default function SubscriptionModal({ test, subscriptions, onClose }) {
  // Calculate the default subscription from test.subscriptions and subscriptions prop
  const getDefaultSubscriptionValue = () => {
    if (
      test.subscriptions &&
      Array.isArray(test.subscriptions) &&
      test.subscriptions.length > 0
    ) {
      const subId = test.subscriptions[0].id;
      const found = subscriptions.find((s) => s.id === subId);
      if (found) {
        return { value: found.id, label: found.name };
      }
    }
    return null;
  };

  // Controlled value for CustomSelect
  const [selectedSubscription, setSelectedSubscription] = useState(getDefaultSubscriptionValue());
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");

  // Update selectedSubscription if test/subscriptions props change
  useEffect(() => {
    setSelectedSubscription(getDefaultSubscriptionValue());
    // eslint-disable-next-line
  }, [test, subscriptions]);

  // Eligibility for linking: no schedules, no users
  const eligible = test.enrolled_students_no === 0 && !test.schedules;

  const handleSelect = (option) => {
    setSelectedSubscription(option);
  };

  const handleLink = async () => {
    if (!selectedSubscription) {
      setInfo("Please select a subscription.");
      return;
    }
    setLoading(true);
    try {
      await adminLinkSubscriptionToExam({
        exam_id: test.test_id,
        subscription_id: selectedSubscription.value,
      });
      setInfo("Successfully linked!");
      setTimeout(() => onClose(true), 1000);
      toast.success(`Subscription type updated successfully to ${selectedSubscription.label}`)
    } catch (e) {
      setInfo("Failed to link: " + (e.message || "Unknown error"));
    }
    setLoading(false);
  };

  return (
    <div className="p-4 max-w-md bg-white rounded shadow-md">
      <div className="mb-4">
        <div className="font-bold text-lg">{test.name}</div>
        <div className="text-sm text-gray-600">Total Marks: {test.total_marks}</div>
        <div className="text-sm text-gray-600">Duration: {test.duration}</div>
        <div className="text-sm text-gray-600">
          Type: {test.is_mock_test === true || test.is_mock_test === "Yes" ? "Mock Test" : "Regular Test"}
        </div>
        <div className="text-sm text-gray-600">
          Enrolled Students: {test.enrolled_students_no}
        </div>
      </div>
      <div className='flex flex-col gap-3'>
        <CustomSelect
          data={subscriptions}
          config={{ key: "id", label: "name" }}
          label="Choose Subscription"
          onSelect={handleSelect}
          value={selectedSubscription} // controlled value
          width="300px"
        />
        <Button
          label="Link Subscription"
          onClick={handleLink}
          disabled={loading || !selectedSubscription}
        />
      </div>
      {info && <div className="mt-2 text-sm text-red-600">{info}</div>}
    </div>
  );
}
