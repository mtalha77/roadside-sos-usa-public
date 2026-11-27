import type { Meta, StoryObj } from "@storybook/react-vite";
import { HelpTip } from "../components/help-tip";
import { State, States } from "./_helpers";

const meta = { title: "Components/HelpTip", component: HelpTip } satisfies Meta<typeof HelpTip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** RSOS-119: a plain explanation on hover, keyboard focus or tap. */
export const AllStates: Story = {
  args: { text: "", label: "" },
  render: () => (
    <States>
      <State label="Next to a label">
        <span className="inline-flex items-center gap-0.5 text-sm font-medium">
          Fill rate
          <HelpTip
            label="About Fill rate"
            text="Of all requests, how many got a provider. 8 of 10 = 80%."
          />
        </span>
      </State>
    </States>
  ),
};
