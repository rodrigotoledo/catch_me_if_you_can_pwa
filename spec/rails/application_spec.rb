require "rails_helper"

RSpec.describe "Rails application" do
  it "loads in the test environment" do
    expect(Rails.env).to eq("test")
  end
end
