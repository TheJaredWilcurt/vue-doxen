import DoxenCodeBox from '@/components/DoxenCodeBox.vue';
import DoxenTextarea from '@/components/formFields/DoxenTextarea.vue';

import { styleTokenPropToDemo } from '@@@/helpers/tokensByComponent.js';

export const createDoxenCodeBoxDemo = function (styleTokens) {
  return {
    component: DoxenCodeBox,
    description: 'This component applies HTML syntax highlighting to code that begins with &lt; and JavaScript syntax highlighting to everything else. Click the code to copy it. If the browser does not provide the Clipboard API, the box selects the code for manual copying.',
    importStatement: 'import { DoxenCodeBox } from \'vue-doxen\'',
    propsToDemo: {
      ...styleTokenPropToDemo(styleTokens, 'DoxenCodeBox'),
      copy: {
        description: 'When enabled, click the box or press Enter or Space to copy the code.'
      },
      code: {
        component: DoxenTextarea,
        props: {
          label: 'Code',
          modelValue: '<ExampleCode :prop="true" />',
          styleTokens
        }
      }
    }
  };
};
