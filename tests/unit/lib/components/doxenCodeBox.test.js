import { styleTokensBuiltIn } from '@/helpers/styleTokens.js';

import DoxenCodeBox from '@/components/DoxenCodeBox.vue';

import testHelpers from '@@/unit/testHelpers.js';

describe('DoxenCodeBox', () => {
  const html = '<div attribute="value">\n  Text\n</div>';
  const js = 'const value = 4;\nconsole.log({\n  key: value\n});';
  const object = {
    key: 'value',
    fn: () => { return 2; }
  };

  // Props
  const code = '<h1>Text</h1>';
  const copy = false;
  const styleTokens = styleTokensBuiltIn;
  const requiredProps = {};

  const consoleError = console.error;

  beforeEach(() => {
    console.error = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    console.error = consoleError;
    vi.useRealTimers();
  });

  const setupWrapper = async (props) => {
    const options = {
      props: {
        ...requiredProps,
        ...props
      }
    };
    const wrapper = await testHelpers.mount(DoxenCodeBox, options);
    return wrapper;
  };

  test('Renders with just required props', async () => {
    const wrapper = await setupWrapper();

    expect(wrapper)
      .toMatchSnapshot();
  });

  test('Renders HTML', async () => {
    const props = {
      code: html,
      styleTokens
    };
    const wrapper = await setupWrapper(props);

    expect(wrapper)
      .toMatchSnapshot();
  });

  test('Renders JavaScript', async () => {
    const props = {
      code: js,
      styleTokens
    };
    const wrapper = await setupWrapper(props);

    expect(wrapper)
      .toMatchSnapshot();
  });

  test('Serialize JS', async () => {
    const props = {
      code: object,
      styleTokens
    };
    const wrapper = await setupWrapper(props);

    expect(wrapper)
      .toMatchSnapshot();
  });

  test('Copy disabled', async () => {
    const props = {
      code,
      copy,
      styleTokens
    };
    const wrapper = await setupWrapper(props);

    await wrapper.find('[data-test="code-container"]').trigger('click');

    expect(wrapper)
      .toMatchSnapshot();
  });

  test('Copy text temporarily displayed after clicking on codebox', async () => {
    const wrapper = await setupWrapper({ code });
    const firstDiv = wrapper.find('[aria-label="Code example"]');
    await firstDiv.trigger('click');

    expect(wrapper.vm.copied)
      .toEqual(true);

    vi.runAllTimers();

    expect(wrapper.vm.copied)
      .toEqual(false);
  });

  test('Copy text temporarily displayed after pressing enter', async () => {
    const wrapper = await setupWrapper({ code });
    const firstDiv = wrapper.find('[aria-label="Code example"]');
    await firstDiv.trigger('keydown.enter');

    expect(wrapper.vm.copied)
      .toEqual(true);

    vi.runAllTimers();

    expect(wrapper.vm.copied)
      .toEqual(false);
  });

  test('Copy text temporarily displayed after pressing space', async () => {
    const wrapper = await setupWrapper({ code });
    const firstDiv = wrapper.find('[aria-label="Code example"]');
    await firstDiv.trigger('keydown.space');

    expect(wrapper.vm.copied)
      .toEqual(true);

    vi.runAllTimers();

    expect(wrapper.vm.copied)
      .toEqual(false);
  });

  describe('Manual copy', () => {
    afterEach(() => {
      document.getSelection().removeAllRanges();
      vi.unstubAllGlobals();
    });

    test.each([
      ['click', undefined],
      ['keydown.enter', {}],
      ['keydown.space', undefined]
    ])('Selects only the code on %s when writeText is unavailable', async (event, clipboard) => {
      vi.stubGlobal('navigator', { clipboard });
      const wrapper = await setupWrapper({ code: html });
      await vi.advanceTimersByTimeAsync(0);

      await wrapper.trigger(event);

      expect(console.error)
        .not.toHaveBeenCalled();
      expect(document.getSelection().toString())
        .toEqual(html);
      expect(wrapper.find('[role="status"]').text())
        .toContain('Ctrl+C');
      expect(wrapper.text())
        .not.toContain('Copied');

      await vi.runAllTimersAsync();

      expect(wrapper.find('[role="status"]').exists())
        .toEqual(false);
      expect(document.getSelection().toString())
        .toEqual(html);
    });

    test('Asks for manual selection if the highlighter renders no code element', async () => {
      vi.stubGlobal('navigator', {});
      const other = await setupWrapper({ code: js });
      document.getSelection().selectAllChildren(other.find('code').element);
      const wrapper = testHelpers.shallowMount(DoxenCodeBox, { props: { code } });

      await wrapper.trigger('click');

      expect(console.error)
        .not.toHaveBeenCalled();
      expect(document.getSelection().toString())
        .toEqual(js);
      expect(wrapper.find('[role="status"]').text())
        .toEqual('Select and copy the code manually');
    });

    test('Leaves the selection alone when copy is disabled', async () => {
      vi.stubGlobal('navigator', {});
      const wrapper = await setupWrapper({ code, copy });

      await wrapper.trigger('click');

      expect(console.error)
        .not.toHaveBeenCalled();
      expect(document.getSelection().rangeCount)
        .toEqual(0);
      expect(wrapper.find('[role="status"]').exists())
        .toEqual(false);
    });

    test('Replaces an earlier success with a fresh manual copy hint', async () => {
      const wrapper = await setupWrapper({ code });
      await wrapper.trigger('click');
      await vi.advanceTimersByTimeAsync(2000);
      expect(wrapper.vm.copied)
        .toEqual(true);

      vi.stubGlobal('navigator', {});
      await wrapper.trigger('click');
      expect(wrapper.text())
        .not.toContain('Copied');

      await vi.advanceTimersByTimeAsync(100);
      expect(wrapper.text())
        .toContain('Ctrl+C');

      wrapper.unmount();
      expect(vi.getTimerCount())
        .toEqual(0);
    });
  });

  describe('Mock clipboard', () => {
    const writeText = navigator.clipboard.writeText;

    beforeEach(() => {
      navigator.clipboard.writeText = vi.fn(() => {
        throw new Error('Clipboard permission missing.');
      });
    });

    afterEach(() => {
      navigator.clipboard.writeText = writeText;
    });

    test('Catch copy error.', async () => {
      const wrapper = await setupWrapper({ code });
      const firstDiv = wrapper.find('[aria-label="Code example"]');
      await firstDiv.trigger('click');

      expect(navigator.clipboard.writeText)
        .toHaveBeenCalledWith(code);

      expect(console.error)
        .toHaveBeenCalledWith('Clipboard permission missing.');
      expect(wrapper.vm.copied)
        .toEqual(false);
      expect(document.getSelection().rangeCount)
        .toEqual(0);
    });
  });
});
