import { useEffect, useState } from 'react';
import CustomSelect from './Select';

const MultiLevelSubjectSelect = ({ levelTree, onChange, defaultLevels = {}, type="course" }) => {
  const [selectedLevels, setSelectedLevels] = useState([]);

  // Initialize default values once
  useEffect(() => {
    const defaults = [];
    for (let i = 1; i <= 4; i++) {
      const key = `${type=="course" ? "level":"expertise"}${i}`;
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
      if (!current || !current[type == "course" ? "sublevels" : "subexpertises"]) return [];
      current = current[type == "course" ? "sublevels" : "subexpertises"].find(item => item.id == selectedLevels[i]);
    }
    return current && current[type == "course" ? "sublevels" : "subexpertises"] || [];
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
      // Show level 0 by default
      if (depth === 0) continue;
  
      // If the previous level is not selected or there are no options for current depth, stop
      if (!selectedLevels[depth - 1] || options.length === 0) {
        return depth;
      }
    }
  
    // If all levels are valid
    return 4;
  };
  

  const visibleDepth = getVisibleDepth();

  useEffect(() => {
    const levelObj = {};
    selectedLevels.forEach((val, index) => {
      levelObj[`${type=="course" ? "level":"expertise"}${index + 1}`] = val;
    });
    if (onChange) {
      onChange(levelObj);
    }
  }, [selectedLevels]);

  const getLevelLabel = (depth) => {
    switch (depth) {
      case 0:
        return type=="course" ? 'Course' : "Expertise1";
      case 1:
        return type=="course" ? 'Category' : "Expertise2";
      case 2:
        return type=="course" ? 'Topic': "Expertise3";
      case 3:
        return type=="course" ? 'Level 4': "Expertise4";
      default:
        return `Level ${depth + 1}`;
    }
  };

  return (
    <>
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
    </>
  );
};

export default MultiLevelSubjectSelect;
