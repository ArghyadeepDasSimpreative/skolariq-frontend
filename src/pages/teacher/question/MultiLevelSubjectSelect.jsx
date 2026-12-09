import { useEffect, useState } from 'react';
import CustomSelect from '../../../components/Select';

const MultiLevelSubjectSelect = ({ levelTree, onChange, defaultLevels = {} }) => {
  const [selectedLevels, setSelectedLevels] = useState([]);

  // Initialize default values once
  useEffect(() => {
    const defaults = [];
    for (let i = 1; i <= 4; i++) {
      const key = `level${i}`;
      if (defaultLevels[key]) {
        defaults.push(defaultLevels[key]);
      } else {
        break;
      }
    }
    setSelectedLevels(defaults);

  }, []);

  const getOptionsForLevel = (depth) => {
    if (depth === 0) return levelTree;

    let current = levelTree?.find(item => item.id == selectedLevels[0]);
   
    for (let i = 1; i < depth; i++) {
      if (!current || !current.sublevels) return [];
      current = current.sublevels.find(item => item.id == selectedLevels[i]);
    }
    return current?.sublevels || [];
  };

  const handleSelect = (depth, selectedValue) => {
    const newSelection = [...selectedLevels];
    newSelection[depth] = selectedValue;
    newSelection.length = depth + 1;
    setSelectedLevels(newSelection);
  };

  const getVisibleDepth = () => {
    for (let depth = 0; depth < 4; depth++) {
      const options = getOptionsForLevel(depth);
      if (depth === 0) continue;
      if (!selectedLevels[depth - 1] || options.length === 0) {
       
        return depth;
      }
    }
  
    return 4;
  };
  

  const visibleDepth = getVisibleDepth();

  useEffect(() => {
    const levelObj = {};
    selectedLevels.forEach((val, index) => {
      levelObj[`level${index + 1}`] = val;
    });
    if (onChange) {
      onChange(levelObj);
    }
  }, [selectedLevels]);

  const getLevelLabel = (depth) => {
    switch (depth) {
      case 0:
        return 'Course';
      case 1:
        return 'Category';
      case 2:
        return 'Topic';
      case 3:
        return 'Level 4';
      default:
        return `Level ${depth + 1}`;
    }
  };

  return (
    <div className="flex flex-wrap gap-4">
      
      {Array.from({ length: visibleDepth }).map((_, depth) => {
        const options = getOptionsForLevel(depth);

        if (options.length === 0) {
          return null;
        }

        const formattedOptions = options.map((item) => ({
          label: item.name,
          value: item.id,
        }));

        const selectedOption = formattedOptions.find(
          (option) => option.value == selectedLevels[depth]
        );

        return (
          <CustomSelect
            key={`level-${depth}`}
            label={`Select ${getLevelLabel(depth)}`}
            data={formattedOptions}
            config={{ label: 'label', key: 'value' }}
            width="250px"
            onSelect={(val) => handleSelect(depth, val.value)}
            defaultValue={selectedOption || null}
          />
        );
      })}
    </div>
  );
};

export default MultiLevelSubjectSelect;
